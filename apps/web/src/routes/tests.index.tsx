import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
	AccessLockedBanner,
	AccessRequiredModal,
	CatalogErrorView,
	EmptyState,
	type MetricItem,
	TestCard,
} from "@/components/learning";
import { TestsFilters, TestsMetrics, TestsPageHeader } from "@/components/tests/components";
import { buildTestTabs, useFilteredTests } from "@/components/tests/hooks";
import { Button } from "@/components/ui/button";
import { ListPageSkeleton } from "@/components/ui/page-skeleton";
import { useSession } from "@/hooks/use-session";
import { normalizeError } from "@/lib/api/errors";
import type { ProfileStats } from "@/lib/api/profile";
import { fetchProfile } from "@/lib/api/profile";
import { fetchAllTests } from "@/lib/api/tests";
import { pageSeo } from "@/lib/seo";
import { cachedPublic } from "@/lib/ssr-cache";
import { getStudentAccessInfo } from "@/lib/student-access";

// Query keys
const PROFILE_STATS_QUERY_KEY = ["profile", "stats"] as const;

// Stale time configuration
const STALE_TIME = 60_000; // 1 minute

export const Route = createFileRoute("/tests/")({
	head: () =>
		pageSeo({
			title: "Թեստեր — MG Drive",
			description: "Քննական թեստեր՝ 20 հարց, 30 րոպե, ինչպես իրական քննությանը։",
			path: "/tests",
		}),
	pendingComponent: ListPageSkeleton,
	pendingMs: 0,
	staleTime: STALE_TIME,
	errorComponent: CatalogErrorView,
	loader: async () => {
		const res = await cachedPublic("tests-list", () => fetchAllTests());
		return { tests: res.data ?? [] };
	},
	component: TestsPage,
});

function TestsPage() {
	const { tests } = Route.useLoaderData();
	const { user } = useSession();
	const [activeTab, setActiveTab] = useState("all");
	const [searchQuery, setSearchQuery] = useState("");
	const [accessModalOpen, setAccessModalOpen] = useState(false);

	const hasAccess = getStudentAccessInfo(user).hasAccess;
	const isRegisteredWithoutAccess = Boolean(user) && !hasAccess;

	// Load profile stats via TanStack Query
	const { data: profileData, error: statsError } = useQuery({
		queryKey: PROFILE_STATS_QUERY_KEY,
		queryFn: async () => {
			const res = await fetchProfile();
			return res.stats;
		},
		enabled: !!user,
		staleTime: STALE_TIME,
		refetchOnWindowFocus: false,
	});

	const stats: ProfileStats = profileData || {
		totalTests: tests.length,
		passedTests: 0,
		failedTests: 0,
		avgScore: 0,
		progressPercent: 0,
		totalGroups: 0,
		completedGroups: 0,
	};

	const filteredTests = useFilteredTests(tests, activeTab, searchQuery);
	const testTabs = useMemo(() => buildTestTabs(tests.length), [tests.length]);

	const metrics: MetricItem[] = [
		{
			value: tests.length,
			unit: "թեստ",
			label: "Ընդհանուր թեստեր",
			description: "Քննական բոլոր թեստերը",
		},
		{
			value: stats.passedTests ?? 0,
			unit: "թեստ",
			label: "Անցած",
			description: "Հաջողությամբ ավարտվածները",
		},
		{
			value: stats.avgScore ?? 0,
			unit: "%",
			isPercentage: true,
			label: "Միջին արդյունք",
			description: "Ճիշտ պատասխանների միջինը",
		},
	];

	return (
		<div className="relative w-full min-h-[calc(100vh-5rem)] bg-gradient-to-b from-slate-100/80 via-[#f8fafc] to-slate-100/60 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-8 sm:py-12 lg:py-14 overflow-hidden">
			<div className="pointer-events-none absolute inset-x-0 top-0 h-96 overflow-hidden">
				<div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[760px] h-[360px] bg-gradient-to-br from-blue-500/8 via-sky-400/6 to-indigo-500/8 blur-3xl rounded-full" />
				<div className="absolute top-20 right-10 w-72 h-72 bg-blue-400/5 blur-3xl rounded-full" />
				<div className="absolute top-40 left-10 w-80 h-80 bg-indigo-400/5 blur-3xl rounded-full" />
			</div>

			<div className="container relative z-10 space-y-7 sm:space-y-8">
				<TestsPageHeader totalTests={tests.length} />
				{isRegisteredWithoutAccess && <AccessLockedBanner kind="tests" />}
				<TestsMetrics metrics={metrics} />
				<TestsFilters
					tabs={testTabs}
					activeTab={activeTab}
					searchQuery={searchQuery}
					onTabChange={setActiveTab}
					onSearchChange={setSearchQuery}
				/>
				{statsError && (
					<div className="mb-4 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-4">
						<p className="text-sm text-rose-700 dark:text-rose-300">
							Տվյալների բեռնման սխալ: {normalizeError(statsError).message}
						</p>
					</div>
				)}
				<div id="tests-results" role="tabpanel" aria-label="Թեստերի ցանկ" className="w-full">
					{filteredTests.length === 0 ? (
						<EmptyState
							title="Թեստեր չեն գտնվել"
							description={
								searchQuery
									? `«${searchQuery}» հարցումով թեստեր չեն գտնվել։ Փորձեք փոխել որոնման պարամետրը։`
									: "Տվյալ պահին հասանելի թեստեր չկան։"
							}
							action={
								searchQuery ? (
									<Button
										variant="outline"
										size="sm"
										className="cursor-pointer"
										onClick={() => setSearchQuery("")}
									>
										Մաքրել որոնումը
									</Button>
								) : undefined
							}
						/>
					) : (
						<div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
							{filteredTests.map((test, i) => (
								<TestCard
									key={test.id}
									test={test}
									index={i}
									isLocked={!hasAccess}
									lockedTitle={
										isRegisteredWithoutAccess
											? "Հասանելիությունը դեռ ակտիվացված չէ"
											: "Անհրաժեշտ է մուտք գործել"
									}
									{...(isRegisteredWithoutAccess
										? { onLockedClick: () => setAccessModalOpen(true) }
										: {})}
								/>
							))}
						</div>
					)}
				</div>
			</div>
			<AccessRequiredModal open={accessModalOpen} onOpenChange={setAccessModalOpen} kind="tests" />
		</div>
	);
}
