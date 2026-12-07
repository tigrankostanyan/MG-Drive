import { Maximize2 } from "lucide-react";
import type { GalleryCard } from "../gallery-data";
import { GALLERY_BOTTOM_TEXT, GALLERY_TOP_TEXT } from "./gallery-config";

interface GalleryGridFallbackProps {
	items: GalleryCard[];
	onSelect: (index: number) => void;
}

/** Static, accessible grid used when WebGL is unavailable or motion is reduced. */
export function GalleryGridFallback({ items, onSelect }: GalleryGridFallbackProps) {
	return (
		<>
			<div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 sm:pb-12">
				<div>
					<div className="inline-flex items-center gap-2 mb-3">
						<span className="size-2 rounded-full bg-primary" />
						<span className="eyebrow font-bold text-slate-500 dark:text-slate-400">
							ՊԱՏԿԵՐԱՍՐԱՀ
						</span>
					</div>
					<h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-black tracking-tight leading-[1.06] text-slate-950 dark:text-white">
						{GALLERY_TOP_TEXT} <span className="text-primary">{GALLERY_BOTTOM_TEXT}</span>.
					</h2>
				</div>
				<div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-slate-200 dark:border-white/12 bg-white dark:bg-white/5 px-4 py-2 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
					<span>{items.length} լուսանկար</span>
				</div>
			</div>

			<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
				{items.map((card, idx) => (
					<button
						key={card.id}
						type="button"
						onClick={() => onSelect(idx)}
						className="group relative aspect-[3/2] overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer text-left"
					>
						<img
							src={card.img}
							alt={card.title || `Լուսանկար ${idx + 1}`}
							loading="lazy"
							className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
						/>
						<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-end justify-between p-3.5">
							<span className="text-xs sm:text-sm font-semibold text-white truncate pr-2">
								{card.title || `Լուսանկար #${idx + 1}`}
							</span>
							<Maximize2 className="size-4 text-white/90 shrink-0" />
						</div>
					</button>
				))}
			</div>
		</>
	);
}
