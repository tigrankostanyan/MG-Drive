import { useEffect, useRef } from "react";
import { MAX_TIMELINE_PROGRESS } from "./scene/timeline";

export function useHeroScrollProgress(
	trackRef: React.RefObject<HTMLElement | null>,
	stickyRef: React.RefObject<HTMLElement | null>,
	enabled: boolean,
	onProgress: (p: number) => void,
): React.RefObject<number> {
	const progressRef = useRef(0);
	const onProgressRef = useRef(onProgress);
	onProgressRef.current = onProgress;

	useEffect(() => {
		if (!enabled) return;
		const track = trackRef.current;
		const sticky = stickyRef.current;
		if (!track || !sticky) return;

		let trackTop = 0;
		let scrollRange = 1;
		let maxProgress = 1;
		let raf = 0;
		let resizeRaf = 0;

		const measureGeometry = () => {
			const range = track.offsetHeight - sticky.offsetHeight;
			scrollRange = range >= 200 ? range : 1;
			maxProgress = Math.min(MAX_TIMELINE_PROGRESS, 1 + sticky.offsetHeight / scrollRange);
			const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
			trackTop = track.getBoundingClientRect().top + window.scrollY - stickyTop;
		};

		const syncProgress = () => {
			raf = 0;
			if (scrollRange <= 1) return;
			const raw = (window.scrollY - trackTop) / scrollRange;
			const clamped = raw < 0 ? 0 : raw > maxProgress ? maxProgress : raw;
			if (Math.abs(clamped - progressRef.current) > 0.0001) {
				progressRef.current = clamped;
				onProgressRef.current(clamped);
			}
		};

		const onScroll = () => {
			if (!raf) raf = window.requestAnimationFrame(syncProgress);
		};

		const onResize = () => {
			if (resizeRaf) return;
			resizeRaf = window.requestAnimationFrame(() => {
				resizeRaf = 0;
				measureGeometry();
				syncProgress();
			});
		};

		measureGeometry();
		syncProgress();
		onProgressRef.current(progressRef.current);

		const resizeObs = new ResizeObserver(onResize);
		resizeObs.observe(track);
		resizeObs.observe(sticky);
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onResize, { passive: true });

		return () => {
			window.cancelAnimationFrame(raf);
			window.cancelAnimationFrame(resizeRaf);
			resizeObs.disconnect();
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onResize);
		};
	}, [trackRef, stickyRef, enabled]);

	return progressRef;
}
