import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { logger } from "@/lib/observability/logger";

interface BeforeInstallPromptEvent extends Event {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Module-level so the event captured at startup is available to any component.
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installGuideOpen = false;
const listeners = new Set<() => void>();
const notify = () => {
	for (const l of listeners) l();
};

// Extend window to include our custom property
declare global {
	interface Window {
		deferredPwaPrompt: BeforeInstallPromptEvent | null;
	}
}

function detectStandalone(): boolean {
	if (typeof window === "undefined") return false;
	const nav = window.navigator as Navigator & { standalone?: boolean };
	return (
		window.matchMedia?.("(display-mode: standalone)").matches === true || nav.standalone === true
	);
}

export function detectPwaPlatform(): "ios" | "android" | "desktop" {
	if (typeof navigator === "undefined") return "desktop";
	const ua = navigator.userAgent.toLowerCase();
	if (/iphone|ipad|ipod/.test(ua)) return "ios";
	if (/android/.test(ua)) return "android";
	return "desktop";
}

if (typeof window !== "undefined") {
	// Check if it was already captured by the inline script
	if (window.deferredPwaPrompt) {
		deferredPrompt = window.deferredPwaPrompt;
		notify();
	}

	window.addEventListener("pwa-prompt-ready", () => {
		if (window.deferredPwaPrompt) {
			deferredPrompt = window.deferredPwaPrompt;
			notify();
		}
	});

	window.addEventListener("beforeinstallprompt", (e) => {
		e.preventDefault();
		deferredPrompt = e as BeforeInstallPromptEvent;
		window.deferredPwaPrompt = deferredPrompt;
		notify();
	});
	window.addEventListener("appinstalled", () => {
		deferredPrompt = null;
		window.deferredPwaPrompt = null;
		installGuideOpen = false;
		notify();
	});
}

/** Registers the service worker (production + dev, browser only). */
export function registerServiceWorker() {
	if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
	const register = () =>
		navigator.serviceWorker.register("/sw.js").catch((err) => {
			logger.error("pwa.sw_registration_failed", "Service worker registration failed", {
				error: err,
			});
		});
	if (document.readyState === "complete") register();
	else window.addEventListener("load", register, { once: true });
}

export function setPwaGuideOpen(open: boolean) {
	installGuideOpen = open;
	notify();
}

export function usePwaInstall() {
	const [, force] = useState(0);

	useEffect(() => {
		const l = () => force((n) => n + 1);
		listeners.add(l);
		return () => {
			listeners.delete(l);
		};
	}, []);

	const canInstall = deferredPrompt !== null;
	const isInstalled = detectStandalone();

	const install = useCallback(async () => {
		if (detectStandalone()) {
			toast.success("Հավելվածն արդեն տեղադրված է", {
				description: "Դուք արդեն օգտագործում եք MG Drive հավելվածը։",
			});
			return true;
		}
		if (!deferredPrompt) {
			setPwaGuideOpen(true);
			return false;
		}
		try {
			const evt = deferredPrompt;
			await evt.prompt();
			const { outcome } = await evt.userChoice;
			deferredPrompt = null;
			if (typeof window !== "undefined") {
				window.deferredPwaPrompt = null;
			}
			notify();
			return outcome === "accepted";
		} catch (err) {
			logger.warn("pwa.install_prompt_failed", "PWA install prompt failed", { error: err });
			deferredPrompt = null;
			if (typeof window !== "undefined") {
				window.deferredPwaPrompt = null;
			}
			setPwaGuideOpen(true);
			return false;
		}
	}, []);

	return {
		canInstall,
		isInstalled,
		installGuideOpen,
		closeInstallGuide: () => setPwaGuideOpen(false),
		install,
	};
}
