import { ChevronDown, FileText, Loader2 } from "lucide-react";
import { memo } from "react";
import type { StudentAnalyticsItem } from "@/lib/api/analytics";
import { GrowthIndicator, ScoreBadge, StatusBadge } from "./StudentAnalyticsBadges";
import { StudentExpandedDetails } from "./StudentExpandedDetails";

export const StudentAnalyticsTableRow = memo(function StudentAnalyticsTableRow({
	student,
	isExpanded,
	isToggling,
	onToggleExpand,
	onToggleAnalytics,
}: {
	student: StudentAnalyticsItem;
	isExpanded: boolean;
	isToggling: boolean;
	onToggleExpand: (id: number) => void;
	onToggleAnalytics: (student: StudentAnalyticsItem) => void;
}) {
	const initial = student.name ? student.name.charAt(0).toUpperCase() : "U";

	return (
		<>
			<tr
				className={`group border-b border-slate-100 dark:border-slate-800/80 transition-colors ${
					isExpanded
						? "bg-slate-50/60 dark:bg-slate-800/30"
						: "hover:bg-slate-50/40 dark:hover:bg-slate-800/20"
				}`}
			>
				<td className="py-4 pl-6 pr-4">
					<div className="flex items-center gap-3">
						{student.avatar ? (
							<img
								src={student.avatar}
								alt={student.name}
								className="size-10 rounded-2xl object-cover ring-2 ring-slate-100 dark:ring-slate-800"
							/>
						) : (
							<div className="grid size-10 place-items-center rounded-2xl bg-blue-50 dark:bg-blue-950/40 font-black text-blue-600 dark:text-blue-400 ring-2 ring-blue-100/50 dark:ring-blue-900/30">
								{initial}
							</div>
						)}
						<div className="min-w-0">
							<div className="flex items-center gap-2">
								<span className="truncate font-extrabold text-sm text-slate-900 dark:text-white">
									{student.name}
								</span>
								{student.groupTitle && (
									<span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
										{student.groupTitle}
									</span>
								)}
							</div>
							<p className="truncate text-xs font-semibold text-slate-400">{student.email}</p>
						</div>
					</div>
				</td>

				<td className="py-4 px-4">
					<div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
						<FileText className="size-3.5 text-slate-400" />
						<span>{student.attempts}</span>
					</div>
				</td>

				<td className="py-4 px-4">
					<ScoreBadge score={student.latestScore} attempts={student.attempts} />
				</td>

				<td className="py-4 px-4 text-xs">
					<GrowthIndicator growth={student.growth} />
				</td>

				<td className="py-4 px-4">
					<StatusBadge status={student.status} />
				</td>

				<td className="py-4 px-4">
					<button
						type="button"
						role="switch"
						aria-checked={student.include_in_analytics}
						disabled={isToggling}
						onClick={() => onToggleAnalytics(student)}
						className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none ${
							student.include_in_analytics ? "bg-[#044dda]" : "bg-slate-200 dark:bg-slate-700"
						} ${isToggling ? "opacity-60 cursor-not-allowed" : ""}`}
					>
						{isToggling ? (
							<span className="absolute inset-0 flex items-center justify-center">
								<Loader2 className="size-3 animate-spin text-white" />
							</span>
						) : (
							<span
								className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all ${
									student.include_in_analytics ? "left-[22px]" : "left-0.5"
								}`}
							/>
						)}
					</button>
				</td>

				<td className="py-4 pr-6 pl-4 text-right">
					<div className="flex items-center justify-end">
						<button
							type="button"
							onClick={() => onToggleExpand(student.id)}
							title={isExpanded ? "Փակել" : "Դիտել մանրամասները"}
							className={`grid size-8 place-items-center rounded-xl transition-all ${
								isExpanded
									? "bg-accent/10 text-accent rotate-180"
									: "text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
							}`}
						>
							<ChevronDown className="size-4" />
						</button>
					</div>
				</td>
			</tr>

			{isExpanded && (
				<tr>
					<td colSpan={7} className="p-0">
						<StudentExpandedDetails student={student} />
					</td>
				</tr>
			)}
		</>
	);
});
