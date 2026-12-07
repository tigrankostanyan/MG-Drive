import { ChevronDown } from "lucide-react";
import type { RefObject } from "react";
import type { PaintVariant } from "./scene/types";
import { PAINT_VARIANTS } from "./stages";

interface HeroStageHudProps {
	paintVariant: PaintVariant;
	hudRef: RefObject<HTMLDivElement | null>;
	paintSelectorRef: RefObject<HTMLDivElement | null>;
	scrollCueRef: RefObject<HTMLDivElement | null>;
	onSelectPaint: (variant: PaintVariant) => void;
}

export function HeroStageHud({
	paintVariant,
	hudRef,
	paintSelectorRef,
	scrollCueRef,
	onSelectPaint,
}: HeroStageHudProps) {
	return (
		<>
			<div
				ref={hudRef}
				className="pointer-events-none absolute inset-x-0 bottom-24 min-[576px]:bottom-4 z-30 flex flex-col items-center sm:bottom-6"
			>
				<div
					ref={scrollCueRef}
					className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/85 bg-white/92 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-700 shadow-sm transition-opacity duration-300 sm:px-3.5 sm:py-1.5 sm:text-[11px] sm:tracking-[0.2em]"
				>
					<span>Սկրոլ արեք</span>
					<ChevronDown className="size-3.5 animate-bounce text-blue-600" />
				</div>
			</div>

			<div
				ref={paintSelectorRef}
				className="pointer-events-auto absolute bottom-[134px] min-[576px]:bottom-14 left-1/2 z-30 flex -translate-x-1/2 flex-row items-center gap-2.5 rounded-full border border-white/85 bg-white/92 px-3 py-2 shadow-[0_8px_28px_-8px_rgba(15,23,42,0.15)] lg:bottom-auto lg:left-auto lg:right-4 lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2 lg:flex-col lg:px-2.5 lg:py-3 xl:right-6"
			>
				{PAINT_VARIANTS.map((variant) => (
					<button
						key={variant.id}
						type="button"
						onClick={() => onSelectPaint(variant.id)}
						aria-label={variant.label}
						title={variant.label}
						className={`size-3.5 cursor-pointer rounded-full border transition-transform ${variant.swatch} ${
							paintVariant === variant.id
								? "scale-125 ring-2 ring-blue-600 ring-offset-2 ring-offset-white"
								: "opacity-75 hover:opacity-100"
						}`}
					/>
				))}
			</div>
		</>
	);
}
