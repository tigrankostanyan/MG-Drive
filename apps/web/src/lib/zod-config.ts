import { z } from "zod";

let configured = false;

/**
 * Disables Zod v4 JIT (`new Function("")`) before schema parsing so strict CSP
 * never emits a `kEvalViolation` issue in Chrome DevTools / Lighthouse Best Practices.
 */
export function ensureZodJitless(): void {
	if (configured) return;
	configured = true;
	z.config({ jitless: true });
}
