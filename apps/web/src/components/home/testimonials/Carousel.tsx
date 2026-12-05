import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import type { ReviewItem } from "@/lib/api/reviews";
import { ReviewCard } from "./ReviewCard";

const CARD_WIDTH_FALLBACK_PX = 400;
const DRAG_SENSITIVITY = 1.4;

export function Carousel({ testimonials }: { testimonials: ReviewItem[] }) {
	const scrollRef = useRef<HTMLElement>(null);
	const progressBarRef = useRef<HTMLDivElement>(null);
	const rafRef = useRef<number | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const isMouseDownRef = useRef(false);
	const dragOffsetLeftRef = useRef(0);
	const startXRef = useRef(0);
	const scrollLeftRef = useRef(0);

	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollLeft = 0;
		}
		const onWindowMouseUp = () => {
			if (isMouseDownRef.current) {
				isMouseDownRef.current = false;
				setIsDragging(false);
			}
		};
		window.addEventListener("mouseup", onWindowMouseUp);
		return () => {
			window.removeEventListener("mouseup", onWindowMouseUp);
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
		};
	}, []);

	const handleScroll = () => {
		if (rafRef.current !== null) return;
		rafRef.current = requestAnimationFrame(() => {
			rafRef.current = null;
			const el = scrollRef.current;
			const bar = progressBarRef.current;
			if (!el || !bar) return;
			const maxScroll = el.scrollWidth - el.clientWidth;
			const progress = maxScroll > 0 ? el.scrollLeft / maxScroll : 1;
			bar.style.transform = `scaleX(${Math.max(progress, 0.15)})`;
		});
	};

	const scrollByAmount = (direction: number) => {
		if (scrollRef.current) {
			const cardWidth = scrollRef.current.firstElementChild?.clientWidth || CARD_WIDTH_FALLBACK_PX;
			scrollRef.current.scrollBy({
				left: direction * (cardWidth + 24),
				behavior: "smooth",
			});
		}
	};

	const handleMouseDown = (e: React.MouseEvent) => {
		if (!scrollRef.current) return;
		isMouseDownRef.current = true;
		setIsDragging(true);
		dragOffsetLeftRef.current = scrollRef.current.offsetLeft;
		startXRef.current = e.pageX - dragOffsetLeftRef.current;
		scrollLeftRef.current = scrollRef.current.scrollLeft;
	};

	const handleMouseMove = (e: React.MouseEvent) => {
		if (!isMouseDownRef.current || !scrollRef.current) return;
		e.preventDefault();
		const x = e.pageX - dragOffsetLeftRef.current;
		const walk = (x - startXRef.current) * DRAG_SENSITIVITY;
		scrollRef.current.scrollLeft = scrollLeftRef.current - walk;
	};

	const handleMouseUpOrLeave = () => {
		if (isMouseDownRef.current) {
			isMouseDownRef.current = false;
			setIsDragging(false);
		}
	};

	const showControls = testimonials.length > 1;

	return (
		<>
			<RevealOnScroll delay={40} distance={76}>
				<section
					ref={scrollRef}
					aria-roledescription="carousel"
					aria-label="Կարծիքների սահիկ"
					tabIndex={0}
					onScroll={handleScroll}
					onMouseDown={handleMouseDown}
					onMouseMove={handleMouseMove}
					onMouseUp={handleMouseUpOrLeave}
					onMouseLeave={handleMouseUpOrLeave}
					className={`flex gap-5 sm:gap-6 pt-2 pb-6 select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
						testimonials.length > 3 ? "overflow-x-auto" : "overflow-x-auto lg:overflow-visible"
					} ${
						isDragging
							? "cursor-grabbing scroll-auto snap-none"
							: "cursor-grab scroll-smooth snap-x snap-mandatory"
					}`}
					style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
				>
					{testimonials.map((item, index) => (
						<ReviewCard key={item.id} item={item} isFeatured={index === 0} />
					))}
				</section>
			</RevealOnScroll>

			{showControls && (
				<RevealOnScroll delay={65} distance={52}>
					<div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
						<div className="w-full max-w-md h-1.5 bg-white/10 rounded-full overflow-hidden">
							<div
								ref={progressBarRef}
								className="h-full w-full origin-left bg-gradient-to-r from-blue-500 to-primary rounded-full"
								style={{ transform: `scaleX(${testimonials.length <= 3 ? 1 : 0.25})` }}
							/>
						</div>
						<div className="flex gap-2.5">
							<button
								type="button"
								onClick={() => scrollByAmount(-1)}
								className="grid size-11 place-items-center rounded-full bg-white/[0.05] border border-white/15 text-white hover:bg-primary hover:border-primary transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
								aria-label="Նախորդ"
							>
								<ArrowLeft className="size-4.5" />
							</button>
							<button
								type="button"
								onClick={() => scrollByAmount(1)}
								className="grid size-11 place-items-center rounded-full bg-primary border border-primary text-white hover:bg-primary-hover transition-all duration-200 shadow-[0_10px_28px_-8px_rgba(37,99,235,0.65)] hover:-translate-y-0.5 cursor-pointer"
								aria-label="Հաջորդ"
							>
								<ArrowRight className="size-4.5" />
							</button>
						</div>
					</div>
				</RevealOnScroll>
			)}
		</>
	);
}
