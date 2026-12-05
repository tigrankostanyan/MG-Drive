import { lazy, Suspense } from "react";
import { useDashboardAnalytics } from "@/hooks/use-dashboard-analytics";
import type { GroupData, RegistrationItem, TestData } from "@/lib/api/types";
import { QuickActionsCard } from "./dashboard/QuickActionsCard";
import { RegistrationsTableCard } from "./dashboard/RegistrationsTableCard";
import { StatCards } from "./dashboard/StatCards";
import type { TabType } from "./types";

// Lazy-load recharts to keep DashboardView chunk small.
const ActivityChartCard = lazy(() =>
	import("./dashboard/ActivityChartCard").then((m) => ({ default: m.ActivityChartCard })),
);
const CategoryPieCard = lazy(() =>
	import("./dashboard/CategoryPieCard").then((m) => ({ default: m.CategoryPieCard })),
);

function ChartSkeleton() {
	return (
		<div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
			<div className="h-6 w-56 rounded-full bg-slate-100 dark:bg-slate-800/50 animate-pulse" />
			<div className="mt-6 h-48 w-full rounded-2xl bg-slate-100 dark:bg-slate-800/50 animate-pulse" />
		</div>
	);
}

export function DashboardView({
	stats,
	groups,
	tests,
	registrations,
	onSelectTab,
}: {
	stats: {
		students: number;
		groups: number;
		tests: number;
		questions: number;
		leads: number;
		passRate: string;
	};
	groups: GroupData[];
	tests: TestData[];
	registrations: RegistrationItem[];
	onSelectTab: (tab: TabType) => void;
}) {
	const { analytics, loading: analyticsLoading } = useDashboardAnalytics();
	const activityData = analytics?.activityData || [
		{ date: "Երկ", tests: 0, passes: 0 },
		{ date: "Երք", tests: 0, passes: 0 },
		{ date: "Չրք", tests: 0, passes: 0 },
		{ date: "Հնգ", tests: 0, passes: 0 },
		{ date: "Ուրբ", tests: 0, passes: 0 },
		{ date: "Շբթ", tests: 0, passes: 0 },
		{ date: "Կիր", tests: 0, passes: 0 },
	];
	const categoryData = analytics?.categoryData || [
		{ name: "Տեսական Խմբեր", value: groups.length, color: "#044dda" },
		{ name: "Թեստեր", value: tests.length, color: "#10B981" },
	];
	const chartsLoading = analyticsLoading && !analytics;
	const computedPassRate = (() => {
		const rows = analytics?.activityData;
		if (!rows || rows.length === 0) return stats.passRate;
		const totalTests = rows.reduce((sum, r) => sum + (r.tests || 0), 0);
		if (totalTests <= 0) return "—";
		const totalPasses = rows.reduce((sum, r) => sum + (r.passes || 0), 0);
		return `${((totalPasses / totalTests) * 100).toFixed(1)}%`;
	})();
	const liveStats = { ...stats, passRate: computedPassRate };
	return (
		<div className="space-y-6">
			<StatCards stats={liveStats} />
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<Suspense fallback={<ChartSkeleton />}>
					<ActivityChartCard activityData={activityData} loading={chartsLoading} />
				</Suspense>
				<Suspense fallback={<ChartSkeleton />}>
					<CategoryPieCard categoryData={categoryData} loading={chartsLoading} />
				</Suspense>
			</div>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<RegistrationsTableCard registrations={registrations} onSelectTab={onSelectTab} />
				<QuickActionsCard onSelectTab={onSelectTab} />
			</div>
		</div>
	);
}
