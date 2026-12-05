import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start";
import { logError } from "./lib/error-logger";
import { renderErrorPage } from "./lib/error-page";
import { CSP_NONCE_HEADER, createCspNonce } from "./lib/security-headers";

const HTTP_INTERNAL_SERVER_ERROR = 500;
const MIDDLEWARE_SCOPE = "request.middleware";

function attachNonceHeader(response: Response, nonce: string): Response {
	try {
		response.headers.set(CSP_NONCE_HEADER, nonce);
		return response;
	} catch {
		const rebuilt = new Headers();
		response.headers.forEach((value, key) => {
			if (key.toLowerCase() !== "set-cookie") rebuilt.append(key, value);
		});
		for (const cookie of response.headers.getSetCookie()) {
			rebuilt.append("set-cookie", cookie);
		}
		rebuilt.set(CSP_NONCE_HEADER, nonce);
		return new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers: rebuilt,
		});
	}
}

const cspMiddleware = createMiddleware().server(async ({ next }) => {
	const nonce = createCspNonce();
	const result = await next({ context: { nonce } });
	result.response = attachNonceHeader(result.response, nonce);
	return result;
});

const errorMiddleware = createMiddleware().server(async ({ next, context }) => {
	try {
		return await next();
	} catch (error) {
		if (error != null && typeof error === "object" && "statusCode" in error) {
			throw error;
		}
		logError(error, { scope: MIDDLEWARE_SCOPE });
		const nonce = (context as { nonce?: string } | undefined)?.nonce ?? createCspNonce();
		return new Response(renderErrorPage(nonce), {
			status: HTTP_INTERNAL_SERVER_ERROR,
			headers: {
				"content-type": "text/html; charset=utf-8",
				[CSP_NONCE_HEADER]: nonce,
			},
		});
	}
});
// Re-add CSRF explicitly since defining src/start.ts opts out of the default
const csrfMiddleware = createCsrfMiddleware({
	filter: (ctx) => ctx.handlerType === "serverFn",
});
export const startInstance = createStart(() => ({
	requestMiddleware: [cspMiddleware, errorMiddleware, csrfMiddleware],
}));
