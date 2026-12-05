import { request } from "@/lib/api/request";

export type ViolationKind = "screenshot_key" | "screen_capture" | "print";

const REPORT_THROTTLE_MS = 1_500;
const GUARD_CLASS = "capture-guard";
const SCREENSHOT_KEYS = new Set(["PrintScreen", "Snapshot"]);
const BLOCKED_CTRL_KEYS = new Set(["s", "u", "p"]);
const BLOCKED_DEVTOOLS_KEYS = new Set(["i", "j", "c"]);

let lastReportAt = 0;

function isEditable(target: EventTarget | null): boolean {
	return (
		target instanceof HTMLElement &&
		(target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
	);
}

function report(kind: ViolationKind): void {
	const now = Date.now();
	if (now - lastReportAt < REPORT_THROTTLE_MS) return;
	lastReportAt = now;
	request("/security/violation", { method: "POST", body: JSON.stringify({ kind }) }).catch(
		(err: { status?: number }) => {
			if (err?.status === 403) window.location.reload();
		},
	);
}

function isMacScreenshot(e: KeyboardEvent): boolean {
	return e.metaKey && e.shiftKey && ["3", "4", "5"].includes(e.key);
}

function isWinSnip(e: KeyboardEvent): boolean {
	return e.metaKey && e.shiftKey && e.key.toLowerCase() === "s";
}

function onKeyDown(e: KeyboardEvent): void {
	if (SCREENSHOT_KEYS.has(e.key) || isMacScreenshot(e) || isWinSnip(e)) {
		e.preventDefault();
		report("screenshot_key");
		return;
	}
	const key = e.key.toLowerCase();
	const mod = e.ctrlKey || e.metaKey;
	if (mod && key === "p") {
		e.preventDefault();
		report("print");
		return;
	}
	const blocked =
		e.key === "F12" ||
		(mod && !isEditable(e.target) && BLOCKED_CTRL_KEYS.has(key)) ||
		(mod && e.shiftKey && BLOCKED_DEVTOOLS_KEYS.has(key));
	if (blocked) e.preventDefault();
}

function onKeyUp(e: KeyboardEvent): void {
	if (SCREENSHOT_KEYS.has(e.key)) navigator.clipboard?.writeText("").catch(() => {});
}

function blockUnlessEditable(e: Event): void {
	if (!isEditable(e.target)) e.preventDefault();
}

function setGuard(on: boolean): void {
	document.documentElement.classList.toggle(GUARD_CLASS, on);
}

function patchDisplayCapture(): () => void {
	const devices = navigator.mediaDevices;
	if (!devices?.getDisplayMedia) return () => {};
	const original = devices.getDisplayMedia.bind(devices);
	devices.getDisplayMedia = () => {
		report("screen_capture");
		return Promise.reject(new DOMException("Screen capture is disabled", "NotAllowedError"));
	};
	return () => {
		devices.getDisplayMedia = original;
	};
}

export function enableContentProtection(opts: { blurOnBlur: boolean }): () => void {
	const onBlur = () => setGuard(true);
	const onFocus = () => setGuard(false);
	const onVisibility = () => setGuard(document.hidden);
	const onBeforePrint = () => report("print");
	const unpatch = patchDisplayCapture();

	document.addEventListener("keydown", onKeyDown, true);
	document.addEventListener("keyup", onKeyUp, true);
	document.addEventListener("contextmenu", blockUnlessEditable);
	document.addEventListener("dragstart", blockUnlessEditable);
	document.addEventListener("copy", blockUnlessEditable);
	document.addEventListener("cut", blockUnlessEditable);
	window.addEventListener("beforeprint", onBeforePrint);
	if (opts.blurOnBlur) {
		window.addEventListener("blur", onBlur);
		window.addEventListener("focus", onFocus);
		document.addEventListener("visibilitychange", onVisibility);
	}

	return () => {
		unpatch();
		setGuard(false);
		document.removeEventListener("keydown", onKeyDown, true);
		document.removeEventListener("keyup", onKeyUp, true);
		document.removeEventListener("contextmenu", blockUnlessEditable);
		document.removeEventListener("dragstart", blockUnlessEditable);
		document.removeEventListener("copy", blockUnlessEditable);
		document.removeEventListener("cut", blockUnlessEditable);
		window.removeEventListener("beforeprint", onBeforePrint);
		window.removeEventListener("blur", onBlur);
		window.removeEventListener("focus", onFocus);
		document.removeEventListener("visibilitychange", onVisibility);
	};
}
