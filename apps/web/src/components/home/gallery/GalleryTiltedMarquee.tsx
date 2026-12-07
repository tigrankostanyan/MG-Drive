import type { RefObject } from "react";
import { useMemo } from "react";
import type { GalleryCard } from "../gallery-data";

interface GalleryTiltedMarqueeProps {
	stageRef: RefObject<HTMLDivElement | null>;
	items: GalleryCard[];
	onSelect: (index: number) => void;
}

interface MarqueeItem {
	card: GalleryCard;
	originalIndex: number;
	key: string;
}

function buildHalfTrack(items: GalleryCard[], offset: number, rowPrefix: string): MarqueeItem[] {
	if (items.length === 0) return [];
	const half: Array<{ card: GalleryCard; originalIndex: number }> = [];
	const minHalf = 8;

	while (half.length < minHalf) {
		for (let i = 0; i < items.length; i += 1) {
			const originalIndex = (i + offset) % items.length;
			const card = items[originalIndex];
			if (card) half.push({ card, originalIndex });
		}
	}

	return half.map((entry, idx) => ({
		...entry,
		key: `${rowPrefix}-${idx}-${entry.card.id}`,
	}));
}

interface MarqueeRowProps {
	entries: MarqueeItem[];
	animation: string;
	onSelect: (index: number) => void;
}

function MarqueeRow({ entries, animation, onSelect }: MarqueeRowProps) {
	const renderHalf = (copy: string) => (
		<div className="flex shrink-0 gap-5 pr-5 sm:gap-7 sm:pr-7">
			{entries.map((entry) => (
				<button
					key={`${copy}-${entry.key}`}
					type="button"
					onClick={() => onSelect(entry.originalIndex)}
					aria-label={entry.card.title || `Բացել լուսանկար ${entry.originalIndex + 1}`}
					className="h-[clamp(140px,26vh,235px)] aspect-[16/10] shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] ring-1 ring-slate-900/10 dark:ring-white/12 transition-transform duration-300 hover:scale-[1.035] hover:z-10 cursor-pointer outline-none"
				>
					<img
						src={entry.card.img}
						alt={entry.card.title}
						loading="lazy"
						decoding="async"
						draggable={false}
						className="h-full w-full object-cover"
					/>
				</button>
			))}
		</div>
	);

	return (
		<div className="flex w-max hover:[animation-play-state:paused]" style={{ animation }}>
			{renderHalf("a")}
			{renderHalf("b")}
		</div>
	);
}

/** Tilted diagonal dual-row marquee shown after the 3D spline ribbon exits. */
export function GalleryTiltedMarquee({ stageRef, items, onSelect }: GalleryTiltedMarqueeProps) {
	const rowOne = useMemo(() => buildHalfTrack(items, 0, "r1"), [items]);
	const rowTwo = useMemo(() => buildHalfTrack(items, Math.floor(items.length / 2), "r2"), [items]);

	return (
		<div
			ref={stageRef}
			className="absolute inset-0 z-[15] overflow-hidden"
			style={{
				opacity: 0,
				pointerEvents: "none",
				transition: "none",
				willChange: "transform, opacity",
			}}
		>
			<div className="absolute inset-x-0 top-[148px] sm:top-[164px] bottom-3 sm:bottom-5 flex items-center justify-center">
				<div className="flex w-[136vw] shrink-0 flex-col gap-4 sm:gap-5 -rotate-[3.5deg] sm:-rotate-[4.5deg] origin-center">
					<MarqueeRow
						entries={rowOne}
						animation="gallery-marquee-left 58s linear infinite"
						onSelect={onSelect}
					/>
					<MarqueeRow
						entries={rowTwo}
						animation="gallery-marquee-right 66s linear infinite"
						onSelect={onSelect}
					/>
				</div>
			</div>
		</div>
	);
}
