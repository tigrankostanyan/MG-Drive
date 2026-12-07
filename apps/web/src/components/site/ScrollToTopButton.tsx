import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const BUTTON_SIZE = 48;
const STROKE_WIDTH = 3;
const RADIUS = (BUTTON_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SHOW_AFTER_PX = 180;

export function ScrollToTopButton({ onScrollTop }: { onScrollTop: () => void }) {
	const [visible, setVisible] = useState(false);
	const visibleRef = useRef(false);
	const ringRef = useRef<SVGCircleElement>(null);

	useEffect(() => {
		let rafId = 0;
		let maxScroll = 0;

		const measure = () => {
			maxScroll = document.documentElement.scrollHeight - window.innerHeight;
		};

		const update = () => {
			rafId = 0;
			const scrollY = window.scrollY;
			const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
			ringRef.current?.setAttribute("stroke-dashoffset", String(CIRCUMFERENCE * (1 - progress)));
			const nextVisible = scrollY > SHOW_AFTER_PX;
			if (nextVisible !== visibleRef.current) {
				visibleRef.current = nextVisible;
				setVisible(nextVisible);
			}
		};

		const scheduleUpdate = () => {
			if (!rafId) rafId = requestAnimationFrame(update);
		};
		const remeasure = () => {
			measure();
			scheduleUpdate();
		};

		measure();
		update();
		window.addEventListener("scroll", scheduleUpdate, { passive: true });
		window.addEventListener("resize", remeasure, { passive: true });
		const resizeObserver =
			typeof ResizeObserver !== "undefined" ? new ResizeObserver(remeasure) : null;
		resizeObserver?.observe(document.documentElement);

		return () => {
			if (rafId) cancelAnimationFrame(rafId);
			window.removeEventListener("scroll", scheduleUpdate);
			window.removeEventListener("resize", remeasure);
			resizeObserver?.disconnect();
		};
	}, []);

	return (
		<button
			type="button"
			onClick={onScrollTop}
			aria-label="Բարձրանալ վերև"
			title="Վերև"
			className={`group fixed right-3.5 bottom-[158px] min-[576px]:bottom-[74px] sm:right-7 sm:bottom-[92px] z-[55] grid size-11 sm:size-12 place-items-center rounded-full bg-white/95 text-primary backdrop-blur-sm shadow-lg shadow-slate-900/10 transition-[opacity,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/20 active:scale-95 outline-none cursor-pointer ${
				visible
					? "opacity-100 translate-y-0 scale-100"
					: "opacity-0 translate-y-3 scale-90 pointer-events-none"
			}`}
		>
			<svg
				width={BUTTON_SIZE}
				height={BUTTON_SIZE}
				viewBox={`0 0 ${BUTTON_SIZE} ${BUTTON_SIZE}`}
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 size-full -rotate-90"
			>
				<circle
					cx={BUTTON_SIZE / 2}
					cy={BUTTON_SIZE / 2}
					r={RADIUS}
					fill="none"
					stroke="currentColor"
					strokeWidth={STROKE_WIDTH}
					className="text-slate-200/90"
				/>
				<circle
					ref={ringRef}
					cx={BUTTON_SIZE / 2}
					cy={BUTTON_SIZE / 2}
					r={RADIUS}
					fill="none"
					stroke="currentColor"
					strokeWidth={STROKE_WIDTH}
					strokeLinecap="round"
					strokeDasharray={CIRCUMFERENCE}
					strokeDashoffset={CIRCUMFERENCE}
					className="text-primary"
				/>
			</svg>
			<ArrowUp className="relative size-5 transition-transform duration-200 group-hover:-translate-y-0.5" />
		</button>
	);
}
