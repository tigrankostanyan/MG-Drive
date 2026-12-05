import { logError } from "./error-logger";

type WindowWithErrorHandlers = Window & {
	__errorHandlersInstalled?: boolean;
};

export function installGlobalErrorHandlers(): void {
	if (typeof window === "undefined") return;
	const target = window as WindowWithErrorHandlers;
	if (target.__errorHandlersInstalled) return;
	target.__errorHandlersInstalled = true;

	// Bubble phase: JS runtime errors only.
	window.addEventListener("error", (event) => {
		logError((event as ErrorEvent).error ?? event, { scope: "window.error" });
	});

	window.addEventListener("unhandledrejection", (event) => {
		// We log it here, so stop the runtime from reporting it as unhandled.
		event.preventDefault();
		const reason = event.reason;
		if (
			(reason instanceof Error && reason.name === "AbortError") ||
			(typeof DOMException !== "undefined" &&
				reason instanceof DOMException &&
				reason.name === "AbortError")
		) {
			return;
		}
		logError(event.reason, { scope: "window.unhandledrejection" });
	});
}
