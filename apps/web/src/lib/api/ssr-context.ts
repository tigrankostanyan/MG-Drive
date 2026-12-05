import { createIsomorphicFn } from "@tanstack/react-start";

const DEV_DEFAULT_API_BASE = "http://127.0.0.1:3300";

export function resolveTrustedApiBase(): string {
	const raw = typeof process !== "undefined" ? process.env["API_URL"]?.trim() : undefined;
	if (raw) {
		try {
			const parsed = new URL(raw);
			if (parsed.protocol === "http:" || parsed.protocol === "https:") {
				return raw.replace(/\/+$/, "");
			}
		} catch {
			return "";
		}
		return "";
	}
	if (typeof process !== "undefined" && process.env["NODE_ENV"] !== "production") {
		return DEV_DEFAULT_API_BASE;
	}
	return "";
}

export const getSsrContext = createIsomorphicFn()
	.server(async () => {
		const { getRequest } = await import("@tanstack/react-start/server");
		const inbound = getRequest().headers;
		return {
			cookie: inbound.get("cookie") ?? "",
			userAgent: inbound.get("user-agent") ?? "",
			forwardedFor: inbound.get("x-forwarded-for") ?? "",
			realIp: inbound.get("x-real-ip") ?? "",
			apiBase: resolveTrustedApiBase(),
		};
	})
	.client(() => ({
		cookie: "",
		userAgent: "",
		forwardedFor: "",
		realIp: "",
		apiBase: "",
	}));
