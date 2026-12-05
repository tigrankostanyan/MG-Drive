import type { RefObject } from "react";
import { smootherstep, smoothstep } from "./scene/timeline";

export interface HeroOverlayRefs {
	copyRef: RefObject<HTMLDivElement | null>;
	copyVeilRef: RefObject<HTMLDivElement | null>;
	stageFrameRef: RefObject<HTMLDivElement | null>;
	hudRef: RefObject<HTMLDivElement | null>;
	paintRef: RefObject<HTMLDivElement | null>;
	scrollCueRef: RefObject<HTMLDivElement | null>;
}

function getContainerSideInset(): number {
	const mediaW = window.innerWidth;
	const layoutW = document.documentElement.clientWidth || mediaW;
	const pad = mediaW >= 1024 ? 32 : mediaW >= 640 ? 24 : mediaW >= 361 ? 16 : 12;
	const contentW = Math.max(0, Math.min(layoutW, 1600) - pad * 2);
	return Math.max(0, (layoutW - contentW) / 2);
}

export function applyHeroOverlay(p: number, refs: HeroOverlayRefs): void {
	const copyLift = smootherstep(0.0, 0.28, p);
	const copyFade = 1 - smoothstep(0.04, 0.25, p);
	const copyShiftY = -copyLift * 180;
	const exitT = smootherstep(0.8, 1.05, p);
	const sideInset = getContainerSideInset() * exitT;
	const stageRadius = exitT * 24;
	const hudOpacity = 1 - smoothstep(0.8, 0.98, p);

	const copy = refs.copyRef.current;
	if (copy) {
		copy.style.opacity = String(copyFade);
		copy.style.transform = `translate3d(0, ${copyShiftY}px, 0)`;
		copy.style.pointerEvents = copyFade < 0.15 ? "none" : "auto";
	}

	const veil = refs.copyVeilRef.current;
	if (veil) veil.style.opacity = String(copyFade);

	const frame = refs.stageFrameRef.current;
	if (frame) {
		if (exitT > 0.002) {
			const layoutW = Math.max(window.innerWidth, 1);
			const scaleX = Math.max(0.86, (layoutW - sideInset * 2) / layoutW);
			const scaleY = 1 - exitT * 0.012;
			const nextTransform = `scale3d(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)}, 1)`;
			const nextRadius = `${stageRadius.toFixed(1)}px`;
			if (frame.style.transform !== nextTransform) frame.style.transform = nextTransform;
			if (frame.style.borderRadius !== nextRadius) frame.style.borderRadius = nextRadius;
		} else if (frame.style.transform !== "" || frame.style.borderRadius !== "") {
			frame.style.transform = "";
			frame.style.borderRadius = "";
		}
	}

	const hud = refs.hudRef.current;
	if (hud) hud.style.opacity = String(hudOpacity);
	const paint = refs.paintRef.current;
	if (paint) paint.style.opacity = String(hudOpacity);

	const cue = refs.scrollCueRef.current;
	if (cue) {
		const hidden = p >= 0.08;
		cue.style.opacity = hidden ? "0" : "1";
		cue.style.pointerEvents = hidden ? "none" : "auto";
	}
}
