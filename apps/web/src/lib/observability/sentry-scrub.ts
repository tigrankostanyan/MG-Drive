import { redactValue } from "./redaction";

type SentryEventLike = {
	request?: {
		cookies?: unknown;
		headers?: Record<string, string>;
		data?: unknown;
	};
	user?: Record<string, unknown>;
	extra?: Record<string, unknown>;
};

const SENSITIVE_HEADER_KEYS = new Set(["cookie", "authorization", "x-csrf-token", "x-api-key"]);

export function scrubSentryEvent<T extends SentryEventLike>(event: T): T {
	if (event.request) {
		delete event.request.cookies;
		if (event.request.headers) {
			const cleanHeaders: Record<string, string> = {};
			for (const [key, value] of Object.entries(event.request.headers)) {
				cleanHeaders[key] = SENSITIVE_HEADER_KEYS.has(key.toLowerCase()) ? "[redacted]" : value;
			}
			event.request.headers = cleanHeaders;
		}
		if (event.request.data !== undefined) {
			event.request.data = redactValue(event.request.data);
		}
	}
	if (event.user) {
		const { id, role } = event.user;
		event.user = {
			...(id !== undefined ? { id } : {}),
			...(role !== undefined ? { role } : {}),
		};
	}
	if (event.extra) {
		event.extra = redactValue(event.extra) as Record<string, unknown>;
	}
	return event;
}
