import type { RefObject } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clamp01, easeOutCubic, GALLERY_PHASES, smoothstep, startRafLoop } from "./gallery-config";

export interface GalleryRefs {
	sectionRef: RefObject<HTMLElement | null>;
	topLineRef: RefObject<HTMLDivElement | null>;
	bottomLineRef: RefObject<HTMLDivElement | null>;
	gridHeaderRef: RefObject<HTMLDivElement | null>;
	progressFillRef: RefObject<HTMLDivElement | null>;
	cueRef: RefObject<HTMLDivElement | null>;
	canvasWrapRef: RefObject<HTMLDivElement | null>;
	tiltedStageRef: RefObject<HTMLDivElement | null>;
	scrollProgressRef: RefObject<number>;
	manualOffsetRef: RefObject<number>;
}

/** All stage refs in one place so children can be wired without prop drilling. */
export function useGalleryRefs(): GalleryRefs {
	const sectionRef = useRef<HTMLElement | null>(null);
	const topLineRef = useRef<HTMLDivElement | null>(null);
	const bottomLineRef = useRef<HTMLDivElement | null>(null);
	const gridHeaderRef = useRef<HTMLDivElement | null>(null);
	const progressFillRef = useRef<HTMLDivElement | null>(null);
	const cueRef = useRef<HTMLDivElement | null>(null);
	const canvasWrapRef = useRef<HTMLDivElement | null>(null);
	const tiltedStageRef = useRef<HTMLDivElement | null>(null);
	const scrollProgressRef = useRef(0);
	const manualOffsetRef = useRef(0);

	// Ref objects are stable across renders, so the bundle is memoised once.
	return useMemo<GalleryRefs>(
		() => ({
			sectionRef,
			topLineRef,
			bottomLineRef,
			gridHeaderRef,
			progressFillRef,
			cueRef,
			canvasWrapRef,
			tiltedStageRef,
			scrollProgressRef,
			manualOffsetRef,
		}),
		[],
	);
}

interface UseGalleryScrollOptions {
	refs: GalleryRefs;
	itemCount: number;
	staticFallback: boolean;
}

function shouldUseStaticGallery(): boolean {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useGalleryStaticFallback() {
	const [staticByEnv, setStaticByEnv] = useState(false);
	const [webglUnavailable, setWebglUnavailable] = useState(false);

	useEffect(() => {
		const update = () => setStaticByEnv(shouldUseStaticGallery());
		update();
		if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
		const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		mqMotion.addEventListener("change", update);
		return () => {
			mqMotion.removeEventListener("change", update);
		};
	}, []);

	const markWebglUnavailable = useCallback(() => setWebglUnavailable(true), []);

	return {
		isStaticFallback: staticByEnv || webglUnavailable,
		markWebglUnavailable,
	};
}

/** Drives every scroll-linked DOM transform for the gallery stage. */
export function useGalleryScroll({ refs, itemCount, staticFallback }: UseGalleryScrollOptions) {
	useEffect(() => {
		if (staticFallback || itemCount === 0) return;

		let isVisible = true;
		let isCompact = window.innerWidth < 768;
		const onVisibility = () => {
			isVisible = !document.hidden;
		};
		const onResize = () => {
			isCompact = window.innerWidth < 768;
		};
		document.addEventListener("visibilitychange", onVisibility);
		window.addEventListener("resize", onResize, { passive: true });

		const stop = startRafLoop(refs.sectionRef, {
			isActive: () => isVisible,
			onFrame: (p) => {
				if (!refs.sectionRef.current) return;
				refs.scrollProgressRef.current = p;

				const textReveal = easeOutCubic(
					clamp01(
						(p - GALLERY_PHASES.textRevealStart) /
							(GALLERY_PHASES.textRevealEnd - GALLERY_PHASES.textRevealStart),
					),
				);
				const textScale = 0.84 + textReveal * 0.16;
				const slideUpPx = (1 - textReveal) * 14;
				const textGlide = smoothstep(GALLERY_PHASES.ribbonStart, GALLERY_PHASES.textExitStart, p);
				const textExit = smoothstep(GALLERY_PHASES.textExitStart, GALLERY_PHASES.textExitEnd, p);
				const textOpacity = textReveal * (1 - textExit);
				const baseShiftVw = isCompact ? 3 : 7;
				const glideSpanVw = isCompact ? 11 : 16;
				const exitSpanVw = isCompact ? 30 : 37;
				const topX = -baseShiftVw + textGlide * glideSpanVw + textExit * exitSpanVw;
				const bottomX = baseShiftVw - textGlide * glideSpanVw - textExit * exitSpanVw;
				const gapVh = isCompact ? 5.2 : 6.8;

				if (refs.topLineRef.current) {
					refs.topLineRef.current.style.transform = `translate3d(${topX}vw, calc(${-gapVh}vh + ${slideUpPx}px), 0) scale(${textScale})`;
					refs.topLineRef.current.style.opacity = String(textOpacity);
				}
				if (refs.bottomLineRef.current) {
					refs.bottomLineRef.current.style.transform = `translate3d(${bottomX}vw, calc(${gapVh}vh + ${slideUpPx}px), 0) scale(${textScale})`;
					refs.bottomLineRef.current.style.opacity = String(textOpacity);
				}

				if (refs.gridHeaderRef.current) {
					const headerReveal = smoothstep(
						GALLERY_PHASES.marqueeStart,
						GALLERY_PHASES.marqueeEnd - 0.02,
						p,
					);
					refs.gridHeaderRef.current.style.opacity = String(headerReveal);
					refs.gridHeaderRef.current.style.transform = `translate3d(0, ${(1 - headerReveal) * 18}px, 0)`;
				}
				if (refs.tiltedStageRef.current) {
					const tiltedReveal = smoothstep(
						GALLERY_PHASES.marqueeStart,
						GALLERY_PHASES.marqueeEnd,
						p,
					);
					refs.tiltedStageRef.current.style.opacity = String(tiltedReveal);
					refs.tiltedStageRef.current.style.transform = `translate3d(0, ${(1 - tiltedReveal) * 44}px, 0) scale(${0.96 + tiltedReveal * 0.04})`;
					refs.tiltedStageRef.current.style.pointerEvents =
						p >= GALLERY_PHASES.marqueeStart + 0.02 ? "auto" : "none";
				}
				if (refs.canvasWrapRef.current) {
					refs.canvasWrapRef.current.style.pointerEvents =
						p >= GALLERY_PHASES.ribbonEnd ? "none" : "auto";
				}
				if (refs.progressFillRef.current) {
					refs.progressFillRef.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
				}
				if (refs.cueRef.current) {
					refs.cueRef.current.style.opacity = String(
						1 - smoothstep(GALLERY_PHASES.ribbonEnd - 0.04, GALLERY_PHASES.marqueeStart + 0.04, p),
					);
				}
			},
		});

		return () => {
			document.removeEventListener("visibilitychange", onVisibility);
			window.removeEventListener("resize", onResize);
			stop();
		};
	}, [refs, itemCount, staticFallback]);
}
