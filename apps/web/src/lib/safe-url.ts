export function safeHref(raw: string | undefined): string | undefined {
	return safeExternalUrl(raw, (url) => isHttp(url));
}

const TEL_STRIP_RE = /[\s\-()]/g;
const TEL_VALID_RE = /^\+?\d{6,20}$/;
const MAILTO_VALID_RE = /^[^\s@?&\r\n]+@[^\s@?&\r\n]+\.[^\s@?&\r\n]+$/;

export function safeTelHref(raw: string | undefined): string | undefined {
	if (!raw) return undefined;
	const cleaned = raw.trim().replace(TEL_STRIP_RE, "");
	return TEL_VALID_RE.test(cleaned) ? `tel:${cleaned}` : undefined;
}

export function safeMailtoHref(raw: string | undefined): string | undefined {
	if (!raw) return undefined;
	const trimmed = raw.trim();
	if (!MAILTO_VALID_RE.test(trimmed)) return undefined;
	return `mailto:${trimmed}`;
}

export function safeImageSrc(
	raw: string | null | undefined,
	opts?: { allowBlob?: boolean },
): string | undefined {
	if (!raw) return undefined;
	const trimmed = raw.trim();
	if (!trimmed) return undefined;
	if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
		return trimmed;
	}
	try {
		const url = new URL(trimmed);
		if (url.protocol === "https:") return url.href;
		if (url.protocol === "blob:" && opts?.allowBlob) return url.href;
		const isDev =
			(typeof import.meta !== "undefined" && Boolean(import.meta.env?.DEV)) ||
			(typeof process !== "undefined" && process.env?.NODE_ENV !== "production");
		if (url.protocol === "http:" && isDev) return url.href;
		return undefined;
	} catch {
		return undefined;
	}
}

const MAP_EMBED_HOSTS = ["www.google.com", "maps.google.com"];

export function safeMapEmbedUrl(raw: string | undefined): string | undefined {
	return safeExternalUrl(extractMapUrl(raw), (url) => {
		if (url.protocol !== "https:" || !MAP_EMBED_HOSTS.includes(url.hostname)) return false;
		if (url.pathname.startsWith("/maps/embed")) return true;
		// Keyless embed picked from the admin map: /maps?q=lat,lng&output=embed
		return url.pathname === "/maps" && url.searchParams.get("output") === "embed";
	});
}

// Admin may paste a full <iframe> embed snippet; keep only its src URL.
function extractMapUrl(raw: string | undefined): string | undefined {
	if (!raw) return raw;
	const trimmed = raw.trim();
	if (!trimmed.includes("<iframe")) return trimmed;
	const match = trimmed.match(/src=["']([^"']+)["']/i);
	return match?.[1];
}

function isHttp(url: URL): boolean {
	return url.protocol === "https:" || url.protocol === "http:";
}

function safeExternalUrl(
	raw: string | undefined,
	isAllowed: (url: URL) => boolean,
): string | undefined {
	if (!raw) return undefined;
	try {
		const url = new URL(raw);
		return isAllowed(url) ? url.href : undefined;
	} catch {
		return undefined;
	}
}
