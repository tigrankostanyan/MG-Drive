import { VITE_MEDIA_BASE } from "./env";

const GOOGLE_IDENTITY_ORIGIN = "https://accounts.google.com";

// Allow separate media origin in CSP when configured.
function mediaOrigin(): string | null {
	if (!VITE_MEDIA_BASE) return null;
	try {
		return new URL(VITE_MEDIA_BASE).origin;
	} catch {
		return null;
	}
}

const MEDIA_ORIGIN = mediaOrigin();
const MEDIA_SRC = MEDIA_ORIGIN ? ` ${MEDIA_ORIGIN}` : "";

const SHARED_DIRECTIVES = [
	"default-src 'self'",
	"base-uri 'self'",
	"object-src 'none'",
	"frame-ancestors 'none'",
	"form-action 'self'",
];

export const CSP_NONCE_HEADER = "x-csp-nonce";

const RESOURCE_DIRECTIVES = [
	"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com",
	"font-src 'self' data: https://fonts.gstatic.com",
	`img-src 'self' data: blob:${MEDIA_SRC} https://*.googleapis.com https://*.gstatic.com https://*.googleusercontent.com https://*.tile.openstreetmap.org`,
	`connect-src 'self' blob:${MEDIA_SRC} ${GOOGLE_IDENTITY_ORIGIN}`,
	"frame-src 'self' https://www.google.com https://maps.google.com https://accounts.google.com",
	"worker-src 'self' blob:",
	"manifest-src 'self'",
];

const NONCE_BYTE_LENGTH = 16;
const HEX_BASE = 16;
const HEX_BYTE_WIDTH = 2;

export function createCspNonce(): string {
	const bytes = new Uint8Array(NONCE_BYTE_LENGTH);
	crypto.getRandomValues(bytes);
	let nonce = "";
	for (const byte of bytes) {
		nonce += byte.toString(HEX_BASE).padStart(HEX_BYTE_WIDTH, "0");
	}
	return nonce;
}

function scriptSrc(local: boolean, nonce: string | undefined): string {
	if (local || !nonce) {
		return `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${GOOGLE_IDENTITY_ORIGIN}`;
	}
	return `script-src 'self' 'nonce-${nonce}' 'wasm-unsafe-eval' ${GOOGLE_IDENTITY_ORIGIN}`;
}

const PERMISSIONS_POLICY = [
	"accelerometer=()",
	"camera=()",
	"display-capture=()",
	"geolocation=()",
	"gyroscope=()",
	"magnetometer=()",
	"microphone=()",
	"payment=()",
	"usb=()",
].join(", ");

function isLocalNetworkOrDev(url: URL): boolean {
	if (typeof process !== "undefined" && process.env["NODE_ENV"] !== "production") {
		return true;
	}
	const host = url.hostname;
	if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") {
		return true;
	}
	return (
		host.endsWith(".local") ||
		/^10\./.test(host) ||
		/^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
		/^192\.168\./.test(host)
	);
}

function isHttpsRequest(url: URL, requestHeaders?: Headers): boolean {
	if (url.protocol === "https:") return true;
	const forwarded = requestHeaders?.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
	return forwarded === "https";
}

export function securityHeaders(
	url: URL,
	nonce?: string,
	requestHeaders?: Headers,
): Record<string, string> {
	const local = isLocalNetworkOrDev(url);
	const directives = [...SHARED_DIRECTIVES, scriptSrc(local, nonce), ...RESOURCE_DIRECTIVES];
	const csp = local ? directives.join("; ") : `${directives.join("; ")}; upgrade-insecure-requests`;
	const headers: Record<string, string> = {
		"Content-Security-Policy": csp,
		"X-Content-Type-Options": "nosniff",
		"X-Frame-Options": "DENY",
		"Referrer-Policy": "strict-origin-when-cross-origin",
		"Permissions-Policy": PERMISSIONS_POLICY,
		"Cross-Origin-Opener-Policy": "same-origin-allow-popups",
	};
	if (!local && isHttpsRequest(url, requestHeaders)) {
		headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload";
	}
	return headers;
}

export function applySecurityHeaders(
	response: Response,
	url: URL,
	nonce?: string,
	requestHeaders?: Headers,
): Response {
	const headers = securityHeaders(url, nonce, requestHeaders);
	try {
		response.headers.delete(CSP_NONCE_HEADER);
		for (const [key, value] of Object.entries(headers)) {
			response.headers.set(key, value);
		}
		return response;
	} catch {
		const rebuilt = new Headers();
		response.headers.forEach((value, key) => {
			const lower = key.toLowerCase();
			if (lower !== "set-cookie" && lower !== CSP_NONCE_HEADER) rebuilt.append(key, value);
		});
		for (const cookie of response.headers.getSetCookie()) {
			rebuilt.append("set-cookie", cookie);
		}
		for (const [key, value] of Object.entries(headers)) {
			rebuilt.set(key, value);
		}
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers: rebuilt,
		});
	}
}
