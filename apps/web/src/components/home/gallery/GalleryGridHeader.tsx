import type { RefObject } from "react";
import { GALLERY_BOTTOM_TEXT, GALLERY_TOP_TEXT } from "./gallery-config";

interface GalleryGridHeaderProps {
	gridHeaderRef: RefObject<HTMLDivElement | null>;
	itemCount: number;
}

/** Bold large editorial header shown as the tilted diagonal marquee settles. */
export function GalleryGridHeader({ gridHeaderRef, itemCount }: GalleryGridHeaderProps) {
	return (
		<div
			ref={gridHeaderRef}
			className="pointer-events-none absolute inset-x-0 top-[72px] sm:top-[92px] z-20"
			style={{ opacity: 0, transition: "none", willChange: "transform, opacity" }}
		>
			<div className="container flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-black tracking-tight leading-[1.06] text-slate-950 dark:text-white">
						<span className="block">{GALLERY_TOP_TEXT}</span>
						<span className="block text-primary">
							{GALLERY_BOTTOM_TEXT}
							<span className="text-slate-950 dark:text-white">.</span>
						</span>
					</h2>
				</div>
				<div className="inline-flex w-fit shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-slate-200/90 dark:border-white/12 bg-white/80 dark:bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 backdrop-blur-md shadow-xs">
					<span className="size-1.5 rounded-full bg-primary" />
					<span>{itemCount} լուսանկար</span>
				</div>
			</div>
		</div>
	);
}
