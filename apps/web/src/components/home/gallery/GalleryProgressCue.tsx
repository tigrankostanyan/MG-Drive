import type { RefObject } from "react";

interface GalleryProgressCueProps {
	cueRef: RefObject<HTMLDivElement | null>;
	progressFillRef: RefObject<HTMLDivElement | null>;
}

/** Minimal bottom HUD: a hairline progress bar plus a scroll/drag hint. */
export function GalleryProgressCue({ cueRef, progressFillRef }: GalleryProgressCueProps) {
	return (
		<div
			ref={cueRef}
			className="pointer-events-none absolute inset-x-0 bottom-24 md:bottom-5 z-20 flex flex-col items-center gap-2 px-4"
			style={{ transition: "none", willChange: "opacity" }}
		>
			<div className="h-[2px] w-28 overflow-hidden rounded-full bg-slate-300/70 dark:bg-white/15">
				<div
					ref={progressFillRef}
					className="h-full w-full origin-left bg-primary"
					style={{ transform: "scaleX(0.04)", transition: "none", willChange: "transform" }}
				/>
			</div>
			<span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-600 dark:text-slate-300 uppercase">
				Սքրոլ կամ քաշեք
			</span>
		</div>
	);
}
