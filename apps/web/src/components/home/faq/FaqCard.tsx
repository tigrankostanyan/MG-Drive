import { Minus, Plus } from "lucide-react";

export function FaqCard({
	q,
	a,
	isOpen,
	onToggle,
	isLast = false,
	buttonId,
	panelId,
}: {
	q: string;
	a: string;
	isOpen: boolean;
	onToggle: () => void;
	isLast?: boolean;
	buttonId: string;
	panelId: string;
}) {
	return (
		<article
			className={`group transition-colors duration-300 ${
				isLast ? "" : "border-b border-slate-200/85 dark:border-white/10"
			}`}
		>
			<h3 className="m-0">
				<button
					id={buttonId}
					type="button"
					onClick={onToggle}
					aria-expanded={isOpen}
					aria-controls={panelId}
					className="flex w-full items-center justify-between gap-5 py-6 sm:py-7 text-left outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-primary/40 rounded-lg"
				>
					<span
						className={`font-display text-[16px] sm:text-[18px] font-bold tracking-tight leading-[1.35] break-words transition-colors duration-200 ${
							isOpen ? "text-primary" : "text-slate-900 dark:text-white group-hover:text-primary"
						}`}
					>
						{q}
					</span>

					<span
						aria-hidden="true"
						className={`grid size-8.5 shrink-0 place-items-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
							isOpen
								? "bg-primary text-white shadow-sm shadow-primary/30 rotate-180"
								: "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 group-hover:bg-primary/10 group-hover:text-primary"
						}`}
					>
						{isOpen ? (
							<Minus className="size-4" strokeWidth={2.5} />
						) : (
							<Plus className="size-4" strokeWidth={2.5} />
						)}
					</span>
				</button>
			</h3>

			<section
				id={panelId}
				aria-labelledby={buttonId}
				className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
					isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
				}`}
			>
				<div className="overflow-hidden">
					<p className="pb-6 sm:pb-7 pr-10 text-[15px] sm:text-[16px] font-medium leading-[1.75] text-slate-600 dark:text-slate-300 break-words whitespace-pre-line">
						{a}
					</p>
				</div>
			</section>
		</article>
	);
}
