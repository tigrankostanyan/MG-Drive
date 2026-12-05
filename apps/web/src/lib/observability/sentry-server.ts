import { init, wrapFetchWithSentry } from "@sentry/tanstackstart-react";
import { scrubSentryEvent } from "./sentry-scrub";

const TRACES_SAMPLE_RATE = 0.1;

type WorkerHandler = {
	fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let initialized = false;

function ensureSentryInitialized(): void {
	if (initialized) return;
	initialized = true;
	init({
		tracesSampleRate: TRACES_SAMPLE_RATE,
		dataCollection: { userInfo: false },
		beforeSend: (event) => scrubSentryEvent(event),
		...(process.env["SENTRY_DSN"] ? { dsn: process.env["SENTRY_DSN"] } : {}),
		...(process.env["SENTRY_ENVIRONMENT"]
			? { environment: process.env["SENTRY_ENVIRONMENT"] }
			: {}),
	});
}

export function withServerSentry(handler: WorkerHandler): WorkerHandler {
	ensureSentryInitialized();
	return wrapFetchWithSentry(handler as unknown as { fetch: typeof fetch }) as WorkerHandler;
}
