import { AlertTriangle, CheckCircle2, Info, Loader2, X, XCircle } from "lucide-react";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const badgeBase = "grid size-8 shrink-0 place-items-center rounded-xl ring-1 ring-inset";

const Toaster = ({ ...props }: ToasterProps) => {
	return (
		<Sonner
			className="toaster group"
			position="bottom-left"
			offset={{ bottom: 20, left: 20 }}
			mobileOffset={{ bottom: 84, left: 14, right: 14 }}
			gap={10}
			visibleToasts={4}
			duration={4000}
			closeButton
			icons={{
				success: (
					<span
						className={`${badgeBase} bg-emerald-500/12 text-emerald-600 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400`}
					>
						<CheckCircle2 className="size-4" strokeWidth={2.25} />
					</span>
				),
				error: (
					<span
						className={`${badgeBase} bg-rose-500/12 text-rose-600 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-400`}
					>
						<XCircle className="size-4" strokeWidth={2.25} />
					</span>
				),
				warning: (
					<span
						className={`${badgeBase} bg-amber-500/12 text-amber-600 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400`}
					>
						<AlertTriangle className="size-4" strokeWidth={2.25} />
					</span>
				),
				info: (
					<span
						className={`${badgeBase} bg-primary/12 text-primary ring-primary/20 dark:bg-primary/20 dark:text-blue-400`}
					>
						<Info className="size-4" strokeWidth={2.25} />
					</span>
				),
				loading: (
					<span
						className={`${badgeBase} bg-slate-100 text-primary ring-slate-200/80 dark:bg-white/10 dark:text-blue-400 dark:ring-white/10`}
					>
						<Loader2 className="size-4 animate-spin" strokeWidth={2.25} />
					</span>
				),
				close: <X className="size-3.5" strokeWidth={2.25} />,
			}}
			toastOptions={{
				unstyled: true,
				classNames: {
					toast:
						"group pointer-events-auto relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-slate-200/85 bg-white/95 px-3.5 py-3 text-slate-900 shadow-[0_14px_36px_-10px_rgba(15,23,42,0.18),0_4px_12px_-4px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all dark:border-white/10 dark:bg-slate-900/95 dark:text-white dark:shadow-[0_16px_40px_-10px_rgba(0,0,0,0.6)]",
					icon: "order-1 flex shrink-0 items-center justify-center",
					content: "order-2 flex min-w-0 flex-1 flex-col gap-0.5",
					title:
						"text-[13.5px] font-bold leading-snug tracking-[-0.01em] text-slate-900 dark:text-white",
					description: "text-[12.5px] font-medium leading-snug text-slate-500 dark:text-slate-400",
					actionButton:
						"order-3 shrink-0 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer",
					cancelButton:
						"order-4 shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15 cursor-pointer",
					closeButton:
						"order-last ml-1 grid size-6.5 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200 cursor-pointer",
					success: "border-l-[3px] border-l-emerald-500",
					error: "border-l-[3px] border-l-rose-500",
					warning: "border-l-[3px] border-l-amber-500",
					info: "border-l-[3px] border-l-primary",
					loading: "border-l-[3px] border-l-primary/60",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
