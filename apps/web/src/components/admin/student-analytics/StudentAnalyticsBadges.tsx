import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import type { StudentAnalyticsItem } from "@/lib/api/analytics";

/** Coloured badge for the student's latest exam score band. */
export function ScoreBadge({ score, attempts }: { score: number; attempts: number }) {
	if (attempts === 0 || score < 50) {
		return (
			<span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
				Ցածր
			</span>
		);
	}
	if (score >= 80) {
		return (
			<span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
				Գերազանց
			</span>
		);
	}
	return (
		<span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
			Միջին
		</span>
	);
}

/** Signed growth value with a trend arrow. */
export function GrowthIndicator({ growth }: { growth: number }) {
	if (growth > 0) {
		return (
			<span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
				<TrendingUp className="size-3.5" />+{growth.toFixed(1)}
			</span>
		);
	}
	if (growth < 0) {
		return (
			<span className="inline-flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400">
				<TrendingDown className="size-3.5" />
				{growth.toFixed(1)}
			</span>
		);
	}
	return <span className="font-semibold text-slate-400">— 0</span>;
}

/** Badge for the computed progress status. */
export function StatusBadge({ status }: { status: StudentAnalyticsItem["status"] }) {
	if (status === "risk") {
		return (
			<span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
				<AlertTriangle className="size-3" />
				Ռիսկային
			</span>
		);
	}
	if (status === "improving") {
		return (
			<span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
				<TrendingUp className="size-3" />
				Աճող
			</span>
		);
	}
	return (
		<span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
			Կայուն
		</span>
	);
}
