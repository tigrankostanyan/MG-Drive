import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { createPortal } from "react-dom";
import type { GalleryCard } from "../gallery-data";

interface GalleryLightboxProps {
	items: GalleryCard[];
	index: number | null;
	onClose: () => void;
	onSelect: (index: number) => void;
}

/** Fullscreen image viewer with keyboard/arrow navigation and a thumbnail strip. */
export function GalleryLightbox({ items, index, onClose, onSelect }: GalleryLightboxProps) {
	if (index === null || typeof document === "undefined") return null;
	const active = items[index];
	if (!active) return null;

	const total = String(items.length).padStart(2, "0");
	const prev = () => onSelect((index - 1 + items.length) % items.length);
	const next = () => onSelect((index + 1) % items.length);

	return createPortal(
		<div
			role="dialog"
			aria-modal="true"
			aria-label={active.title || "Պատկերասրահ"}
			className="fixed inset-0 flex flex-col items-center justify-between bg-slate-950/94 p-4 sm:p-6 backdrop-blur-xl animate-in fade-in duration-200"
			style={{ zIndex: 9999 }}
		>
			<button
				type="button"
				aria-label="Փակել նախադիտումը"
				onClick={onClose}
				className="absolute inset-0 cursor-default"
			/>

			<div className="relative z-20 flex w-full max-w-6xl items-center justify-between pt-1">
				<div className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/8 px-4 py-2 font-mono text-xs font-semibold tracking-wider text-white/90 backdrop-blur-md">
					<span className="size-1.5 rounded-full bg-primary" />
					<span>
						{String(index + 1).padStart(2, "0")} / {total}
					</span>
				</div>
				<button
					type="button"
					onClick={onClose}
					aria-label="Փակել"
					className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-slate-950 cursor-pointer"
				>
					<X className="size-5" />
				</button>
			</div>

			{items.length > 1 && (
				<>
					<button
						type="button"
						onClick={prev}
						aria-label="Նախորդ նկարը"
						className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 grid size-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-slate-950 cursor-pointer"
					>
						<ChevronLeft className="size-5" />
					</button>
					<button
						type="button"
						onClick={next}
						aria-label="Հաջորդ նկարը"
						className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 grid size-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-slate-950 cursor-pointer"
					>
						<ChevronRight className="size-5" />
					</button>
				</>
			)}

			<div className="pointer-events-none relative z-10 flex max-w-5xl w-full flex-1 flex-col items-center justify-center gap-3 py-3 min-h-0">
				<img
					src={active.img}
					alt={active.title || `Լուսանկար ${index + 1}`}
					className="pointer-events-auto max-h-[70vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/12"
				/>
				{(active.title || active.subtitle) && (
					<div className="pointer-events-auto text-center max-w-2xl px-4">
						{active.title && (
							<p className="font-display text-base sm:text-lg font-bold text-white">
								{active.title}
							</p>
						)}
						{active.subtitle && (
							<p className="mt-0.5 text-xs sm:text-sm text-white/65">{active.subtitle}</p>
						)}
					</div>
				)}
			</div>

			{items.length > 1 && (
				<div className="relative z-20 flex max-w-full items-center gap-2 overflow-x-auto no-scrollbar rounded-2xl border border-white/10 bg-white/6 p-2 backdrop-blur-md">
					{items.map((item, idx) => (
						<button
							key={item.id}
							type="button"
							onClick={() => onSelect(idx)}
							aria-label={`Բացել նկար ${idx + 1}`}
							className={`relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer ${
								idx === index
									? "border-primary ring-2 ring-primary/60 opacity-100 scale-105"
									: "border-white/15 opacity-55 hover:opacity-90"
							}`}
						>
							<img
								src={item.img}
								alt={item.title || `Մանրապատկեր ${idx + 1}`}
								className="h-full w-full object-cover"
							/>
						</button>
					))}
				</div>
			)}
		</div>,
		document.body,
	);
}
