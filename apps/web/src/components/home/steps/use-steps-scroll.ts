import {
	type MutableRefObject,
	type RefObject,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import { smoothScrollToY } from "@/hooks/use-lenis";

export function useStepsScroll(
	trackRef: RefObject<HTMLElement | null>,
	stickyRef: RefObject<HTMLElement | null>,
	enabled: boolean,
): {
	scrollProgressRef: MutableRefObject<number>;
	scrollToProgress: (targetProgress: number) => void;
} {
	const scrollProgressRef = useRef(0);

	useEffect(() => {
		if (!enabled) return;
		const track = trackRef.current;
		const sticky = stickyRef.current;
		if (!track || !sticky) return;

		let raf = 0;
		let resizeRaf = 0;
		let trackTop = 0;
		let scrollRange = 1;
		let isNear = true;

		const measureGeometry = () => {
			const range = track.offsetHeight - sticky.offsetHeight;
			scrollRange = range >= 120 ? range : 1;
			const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
			trackTop = track.getBoundingClientRect().top + window.scrollY - stickyTop;
		};

		const syncProgress = () => {
			raf = 0;
			if (!isNear || scrollRange <= 1) return;
			const raw = (window.scrollY - trackTop) / scrollRange;
			scrollProgressRef.current = raw < 0 ? 0 : raw > 1 ? 1 : raw;
		};

		const onScroll = () => {
			if (isNear && !raf) raf = window.requestAnimationFrame(syncProgress);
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

		const io = new IntersectionObserver(
			(entries) => {
				isNear = entries[0]?.isIntersecting ?? true;
				if (isNear) {
					measureGeometry();
					syncProgress();
				}
			},
			{ rootMargin: "400px 0px" },
		);
		io.observe(track);

		const ro = new ResizeObserver(onResize);
		ro.observe(track);
		ro.observe(sticky);
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onResize, { passive: true });
		return () => {
			window.cancelAnimationFrame(raf);
			window.cancelAnimationFrame(resizeRaf);
			io.disconnect();
			ro.disconnect();
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onResize);
		};
	}, [trackRef, stickyRef, enabled]);

	const scrollToProgress = useCallback(
		(targetProgress: number) => {
			const track = trackRef.current;
			const sticky = stickyRef.current;
			if (!track || !sticky) return;
			const clamped = Math.max(0, Math.min(1, targetProgress));
			const range = Math.max(track.offsetHeight - sticky.offsetHeight, 1);
			const trackTop = track.getBoundingClientRect().top + window.scrollY;
			const stickyTop = Number.parseFloat(getComputedStyle(sticky).top) || 0;
			smoothScrollToY(Math.max(0, trackTop - stickyTop + clamped * range));
		},
		[trackRef, stickyRef],
	);

	return { scrollProgressRef, scrollToProgress };
}

export function useReducedMotion(): boolean {
	const [reduced, setReduced] = useState(false);

	useEffect(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		const sync = () => setReduced(mq.matches);
		sync();
		mq.addEventListener("change", sync);
		return () => mq.removeEventListener("change", sync);
	}, []);

	return reduced;
}
