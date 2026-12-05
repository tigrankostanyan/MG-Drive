/** Shared easing + layout constants for the gallery scroll choreography. */
export const GALLERY_TOP_TEXT = "Իրական կադրեր";
export const GALLERY_BOTTOM_TEXT = "մեր դասերից";

export const GALLERY_MARQUEE_TEXT =
	"ԱՎՏՈԴՊՐՈՑ • ՈՒՍՈՒՑՈՂԱԿԱՆ ՎԱՐԺՈՒԹՅՈՒՆ • ԱՎՏՈԴՊՐՈՑ • ՈՒՍՈՒՑՈՂԱԿԱՆ ՎԱՐԺՈՒԹՅՈՒՆ •";

export const GALLERY_PHASES = {
	carsEnd: 0.21,
	carsHide: 0.23,
	textRevealStart: 0.03,
	textRevealEnd: 0.2,
	ribbonStart: 0.21,
	ribbonEnd: 0.83,
	textExitStart: 0.76,
	textExitEnd: 0.84,
	marqueeStart: 0.84,
	marqueeEnd: 0.96,
} as const;

export function clamp01(x: number): number {
	return Math.min(1, Math.max(0, x));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
	const t = clamp01((x - edge0) / (edge1 - edge0));
	return t * t * (3 - 2 * t);
}

export function easeOutCubic(x: number): number {
	const t = clamp01(x);
	return 1 - (1 - t) ** 3;
}

/** Scroll progress of a sticky section (0 at section top, 1 at section bottom). */
export function readSectionProgress(el: HTMLElement, viewportHeight: number): number {
	const rect = el.getBoundingClientRect();
	const scrollable = Math.max(1, el.offsetHeight - viewportHeight);
	return clamp01(-rect.top / scrollable);
}

export interface UseRafLoopOptions {
	onFrame: (progress: number, deltaSeconds: number, elapsedSeconds: number) => void;
	isActive: () => boolean;
}

export function startRafLoop(
	sectionRef: React.RefObject<HTMLElement | null>,
	{ onFrame, isActive }: UseRafLoopOptions,
): () => void {
	let rafId = 0;
	let last = performance.now();
	let elapsed = 0;
	let inView = false;
	let lastProgress = Number.NaN;

	const sync = (now: number) => {
		rafId = 0;
		if (!inView || !isActive() || document.hidden) return;
		const dt = Math.min(0.05, Math.max(0.001, (now - last) * 0.001));
		last = now;
		elapsed += dt;

		const el = sectionRef.current;
		if (!el) return;

		const progress = readSectionProgress(el, Math.max(1, window.innerHeight));
		if (Math.abs(progress - lastProgress) < 0.00015) return;
		lastProgress = progress;
		onFrame(progress, dt, elapsed);
	};

	const schedule = () => {
		if (!rafId && inView && isActive() && !document.hidden) {
			rafId = window.requestAnimationFrame(sync);
		}
	};

	const observer =
		typeof IntersectionObserver !== "undefined"
			? new IntersectionObserver(
					([entry]) => {
						inView = entry?.isIntersecting ?? false;
						if (inView) schedule();
					},
					{ rootMargin: "250px 0px" },
				)
			: null;
	if (observer && sectionRef.current) observer.observe(sectionRef.current);
	else inView = true;

	window.addEventListener("scroll", schedule, { passive: true });
	window.addEventListener("resize", schedule, { passive: true });
	document.addEventListener("visibilitychange", schedule);

	schedule();
	return () => {
		window.cancelAnimationFrame(rafId);
		observer?.disconnect();
		window.removeEventListener("scroll", schedule);
		window.removeEventListener("resize", schedule);
		document.removeEventListener("visibilitychange", schedule);
	};
}
