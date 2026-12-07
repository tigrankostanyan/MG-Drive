import { CheckCircle2, Clock, Lock, Unlock } from "lucide-react";
import type { StudentGroupData } from "@/lib/api/types";
import type { GroupScheduleInfo } from "@/lib/group-schedule";

const BADGE_BASE =
	"inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold leading-4";

export function GroupCardBadges({
	group,
	schedule,
}: {
	group: StudentGroupData;
	schedule: GroupScheduleInfo;
}) {
	const isActive = schedule.state === "no-schedule" || schedule.state === "active";

	return (
		<div className="mb-2 flex min-h-7 flex-wrap items-center gap-1.5">
			<span className="inline-flex items-center whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold leading-4 text-slate-400 dark:bg-slate-800">
				#{group.id}
			</span>
			{isActive ? (
				<span
					className={`${BADGE_BASE} bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400`}
				>
					<CheckCircle2 className="size-3 shrink-0" />
					{schedule.label}
				</span>
			) : schedule.state === "pending" ? (
				<span
					className={`${BADGE_BASE} bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400`}
				>
					<Clock className="size-3 shrink-0" />
					{schedule.label}
				</span>
			) : (
				<span
					className={`${BADGE_BASE} bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500`}
				>
					<Clock className="size-3 shrink-0" />
					{schedule.label}
				</span>
			)}
			{group.grantStudentAccess ? (
				<span className={`${BADGE_BASE} bg-accent/10 text-accent dark:bg-accent/20`}>
					<Unlock className="size-3 shrink-0" />
					Թույլատրված
				</span>
			) : (
				<span
					className={`${BADGE_BASE} bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500`}
				>
					<Lock className="size-3 shrink-0" />
					Ոչ թույլատրված
				</span>
			)}
		</div>
	);
}
