import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function AdminCard({
	icon: Icon,
	iconClassName,
	stripClassName,
	title,
	description,
	headerAction,
	footer,
	className = "",
	children,
}: {
	icon: LucideIcon;
	iconClassName: string;
	stripClassName: string;
	title: string;
	description?: string;
	headerAction?: ReactNode;
	footer?: ReactNode;
	className?: string;
	children: ReactNode;
}) {
	return (
		<div
			className={`relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-[#0B0F17] dark:shadow-none ${className}`}
		>
			<div className="relative border-b border-slate-100/90 px-4 py-4 sm:px-6 sm:py-6 md:px-8 md:py-7 dark:border-slate-800/80">
				<div
					aria-hidden="true"
					className={`pointer-events-none absolute inset-0 ${stripClassName}`}
				/>
				<div
					className={
						headerAction
							? "relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
							: "relative flex items-center gap-4"
					}
				>
					<div className="flex min-w-0 items-center gap-3 sm:gap-4">
						<div
							className={`flex size-11 sm:size-14 shrink-0 items-center justify-center rounded-2xl text-white ${iconClassName}`}
						>
							<Icon className="size-5 sm:size-6" />
						</div>
						<div className="min-w-0">
							<h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white break-words">
								{title}
							</h2>
							{description && (
								<p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
							)}
						</div>
					</div>
					{headerAction && <div className="shrink-0">{headerAction}</div>}
				</div>
			</div>
			<div className="flex flex-1 flex-col gap-5 sm:gap-6 p-4 sm:p-6 md:p-8">
				{children}
				{footer && (
					<div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5 sm:pt-6 dark:border-slate-800">
						{footer}
					</div>
				)}
			</div>
		</div>
	);
}
