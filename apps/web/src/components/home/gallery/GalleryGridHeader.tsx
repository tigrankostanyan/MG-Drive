import type { RefObject } from "react";
import { GALLERY_BOTTOM_TEXT, GALLERY_TOP_TEXT } from "./gallery-config";

interface GalleryGridHeaderProps {
	gridHeaderRef: RefObject<HTMLDivElement | null>;
	itemCount: number;
}

export function GalleryGridHeader({ gridHeaderRef, itemCount }: GalleryGridHeaderProps) {
	return (
		<div
			ref={gridHeaderRef}
			className="pointer-events-none absolute inset-x-0 top-[76px] sm:top-[92px] z-20"
			style={{ opacity: 0, transition: "none", willChange: "transform, opacity" }}
		>
			<div className="container flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="min-w-0">
					<div className="mb-2 inline-flex items-center gap-2">
						<span className="size-2 rounded-full bg-primary" />
						<span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
							Պատկերասրահ
						</span>
					</div>
					<h2 className="font-display text-2xl sm:text-4xl lg:text-[46px] font-black tracking-tight leading-[1.08] text-slate-950 dark:text-white">
						{GALLERY_TOP_TEXT} <span className="text-primary">{GALLERY_BOTTOM_TEXT}</span>.
					</h2>
				</div>
				<div className="inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-slate-700 shadow-xs backdrop-blur-md dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-200">
					<span className="size-1.5 rounded-full bg-primary" />
					<span>{itemCount} լուսանկար</span>
				</div>
			</div>
		</div>
	);
}
