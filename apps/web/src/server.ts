import { logError } from "./lib/error-logger";
import { renderErrorPage } from "./lib/error-page";
import { withServerSentry } from "./lib/observability/sentry-server";
import { applySecurityHeaders, CSP_NONCE_HEADER, createCspNonce } from "./lib/security-headers";

const HTTP_INTERNAL_SERVER_ERROR = 500;
const SSR_SCOPE = "server.ssr";

type ServerEntry = {
	fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};
let serverEntryPromise: Promise<ServerEntry> | undefined;
async function getServerEntry(): Promise<ServerEntry> {
	if (!serverEntryPromise) {
		serverEntryPromise = import("@tanstack/react-start/server-entry").then(
			(m) => (m.default ?? m) as ServerEntry,
		);
	}
	return serverEntryPromise;
}
// h3 swallows in-handler throws into a generic 500 Response; detect and re-render
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
	if (response.status < HTTP_INTERNAL_SERVER_ERROR) return response;
	const contentType = response.headers.get("content-type") ?? "";
	if (!contentType.includes("application/json")) return response;
	const body = await response.clone().text();
	if (!isH3SwallowedErrorBody(body)) return response;
	logError(new Error(`h3 swallowed SSR error: ${body}`), {
		scope: SSR_SCOPE,
	});
	const nonce = createCspNonce();
	return new Response(renderErrorPage(nonce), {
		status: HTTP_INTERNAL_SERVER_ERROR,
		headers: {
			"content-type": "text/html; charset=utf-8",
			[CSP_NONCE_HEADER]: nonce,
		},
	});
}
function isH3SwallowedErrorBody(body: string): boolean {
	try {
		const payload = JSON.parse(body) as {
			unhandled?: unknown;
			message?: unknown;
		};
		return payload.unhandled === true && payload.message === "HTTPError";
	} catch {
		return false;
	}
}

function extractNonceFromResponse(response: Response): string | undefined {
	const headerNonce = response.headers.get(CSP_NONCE_HEADER)?.trim();
	if (headerNonce && /^[a-f0-9]+$/i.test(headerNonce)) return headerNonce;
	const csp = response.headers.get("content-security-policy");
	if (!csp) return undefined;
	const match = /nonce-([a-f0-9]+)/i.exec(csp);
	return match?.[1];
}

const worker = {
	async fetch(request: Request, env: unknown, ctx: unknown) {
		const url = new URL(request.url);
		try {
			const handler = await getServerEntry();
			const response = await handler.fetch(request, env, ctx);
			const normalized = await normalizeCatastrophicSsrResponse(response);
			const nonce = extractNonceFromResponse(normalized);
			return applySecurityHeaders(normalized, url, nonce, request.headers);
		} catch (error) {
			logError(error, { scope: SSR_SCOPE });
			const fallbackNonce = createCspNonce();
			return applySecurityHeaders(
				new Response(renderErrorPage(fallbackNonce), {
					status: HTTP_INTERNAL_SERVER_ERROR,
					headers: { "content-type": "text/html; charset=utf-8" },
				}),
				url,
				fallbackNonce,
				request.headers,
			);
		}
	},
};

export default withServerSentry(worker);
