import type Lenis from "lenis";
import { useEffect, useRef } from "react";

const EASING_UPPER_BOUND = 1.001;
let activeLenis: Lenis | null = null;

export function smoothScrollToY(
	top: number,
	{ immediate = false }: { immediate?: boolean } = {},
): void {
	if (typeof window === "undefined") return;
	if (activeLenis) {
		activeLenis.scrollTo(top, immediate ? { immediate: true } : { duration: 1.0 });
		return;
	}
	const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
	window.scrollTo({ top, behavior: immediate || reduced ? "auto" : "smooth" });
}

function shouldUseSmoothScroll(): boolean {
	if (typeof window.matchMedia !== "function") return true;
	if (window.matchMedia("(pointer: coarse)").matches) return false;
	return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useLenis({ skip = false }: { skip?: boolean } = {}) {
	const lenisRef = useRef<Lenis | null>(null);

	useEffect(() => {
		if (skip || typeof window === "undefined" || !shouldUseSmoothScroll()) return;

		let cancelled = false;
		let rafId = 0;
		let lenis: Lenis | null = null;

		const raf = (time: number) => {
			lenis?.raf(time);
			rafId = requestAnimationFrame(raf);
		};
		const handleVisibility = () => {
			if (!lenis) return;
			if (document.hidden) {
				cancelAnimationFrame(rafId);
				rafId = 0;
			} else if (!rafId) {
				rafId = requestAnimationFrame(raf);
			}
		};

		const init = async () => {
			const { default: LenisCtor } = await import("lenis");
			if (cancelled) return;
			lenis = new LenisCtor({
				duration: 1.1,
				easing: (t: number) => Math.min(1, EASING_UPPER_BOUND - 2 ** (-10 * t)),
				smoothWheel: true,
				wheelMultiplier: 0.95,
			});
			lenisRef.current = lenis;
			activeLenis = lenis;
			document.addEventListener("visibilitychange", handleVisibility);
			rafId = requestAnimationFrame(raf);
		};

		void init();

		return () => {
			cancelled = true;
			cancelAnimationFrame(rafId);
			document.removeEventListener("visibilitychange", handleVisibility);
			if (activeLenis === lenis) activeLenis = null;
			lenis?.destroy();
			lenisRef.current = null;
		};
	}, [skip]);

	return lenisRef;
}
