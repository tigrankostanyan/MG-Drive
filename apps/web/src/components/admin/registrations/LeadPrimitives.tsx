import { Check, Copy, Loader2, Phone, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { safeTelHref } from "@/lib/safe-url";

export function CopyValue({
	value,
	copied,
	onCopy,
	className = "",
}: {
	value: string;
	copied: boolean;
	onCopy: () => void;
	className?: string;
}) {
	return (
		<button
			type="button"
			onClick={onCopy}
			title="Սեղմեք՝ պատճենելու համար"
			className={`group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 -ml-2 text-left font-mono font-bold text-accent hover:bg-accent/10 transition-colors cursor-pointer ${className}`}
		>
			<span>{value}</span>
			{copied ? (
				<Check className="size-3.5 text-emerald-500" />
			) : (
				<Copy className="size-3 opacity-50 group-hover:opacity-100 transition-opacity" />
			)}
		</button>
	);
}

export function LeadActions({
	phone,
	onDelete,
	deleting,
	deleteLabel,
}: {
	phone: string;
	onDelete: () => void;
	deleting: boolean;
	deleteLabel: string;
}) {
	const tel = safeTelHref(phone);
	return (
		<div className="flex items-center gap-2">
			{tel && (
				<a
					href={tel}
					className="inline-flex items-center gap-1 rounded-xl bg-accent/10 px-3 py-1.5 font-bold text-accent hover:bg-accent/15 dark:bg-accent/20 dark:text-accent"
				>
					<Phone className="size-3.5" /> Զանգել
				</a>
			)}
			<button
				type="button"
				onClick={onDelete}
				disabled={deleting}
				aria-label={deleteLabel}
				aria-busy={deleting ? true : undefined}
				className="grid size-8 place-items-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 disabled:pointer-events-none disabled:opacity-60 cursor-pointer dark:bg-rose-950/40 dark:text-rose-400"
			>
				{deleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
			</button>
		</div>
	);
}

export function LeadCard({
	title,
	subtitle,
	rows,
	actions,
}: {
	title: ReactNode;
	subtitle?: ReactNode;
	rows: { label: string; value: ReactNode }[];
	actions: ReactNode;
}) {
	return (
		<div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
			<div className="mb-3">
				<p className="text-sm font-extrabold text-slate-900 dark:text-white">{title}</p>
				{subtitle && <div className="mt-0.5 text-[11px] text-slate-400">{subtitle}</div>}
			</div>
			<dl className="space-y-2">
				{rows.map((row) => (
					<div key={row.label} className="flex items-start justify-between gap-4">
						<dt className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-slate-400">
							{row.label}
						</dt>
						<dd className="min-w-0 text-right text-xs text-slate-600 dark:text-slate-300">
							{row.value}
						</dd>
					</div>
				))}
			</dl>
			<div className="mt-4 flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
				{actions}
			</div>
		</div>
	);
}

export function LeadEmptyNotice({
	icon,
	title,
	description,
	card = false,
}: {
	icon: ReactNode;
	title: string;
	description: string;
	card?: boolean;
}) {
	return (
		<div
			role="status"
			className={
				card
					? "flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-white py-16 text-center text-slate-400 dark:border-slate-800 dark:bg-slate-900/60"
					: "flex flex-col items-center gap-3 text-center text-slate-400"
			}
		>
			{icon}
			<p className="text-sm font-bold text-slate-500 dark:text-slate-400">{title}</p>
			<p className={card ? "px-6 text-xs" : "text-xs"}>{description}</p>
		</div>
	);
}
