import type { SeverityLevel } from "@sentry/tanstackstart-react";
import type { LogFields } from "./logger";

export type ErrorReportContext = {
	scope: string;
	meta?: LogFields;
};

type SentryModule = typeof import("@sentry/tanstackstart-react");

let sentryPromise: Promise<SentryModule> | null = null;

// loaded on first report so the SDK stays out of the entry bundle
function loadSentry(): Promise<SentryModule> {
	sentryPromise ??= import("@sentry/tanstackstart-react");
	return sentryPromise;
}

function report(context: ErrorReportContext, capture: (sentry: SentryModule) => void): void {
	void loadSentry()
		.then((sentry) => {
			sentry.withScope((scope) => {
				scope.setTag("scope", context.scope);
				if (context.meta) scope.setContext("meta", context.meta);
				capture(sentry);
			});
		})
		.catch(() => {
			// reporting must never break the error path it observes
		});
}

export function reportError(error: unknown, context: ErrorReportContext): void {
	report(context, (sentry) => {
		sentry.captureException(error);
	});
}

export function reportMessage(
	message: string,
	context: ErrorReportContext,
	level: SeverityLevel = "error",
): void {
	report(context, (sentry) => {
		sentry.captureMessage(message, level);
	});
}
