import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GroupsFilters, GroupsMetrics, GroupsPageHeader } from "@/components/groups/components";
import { useFilteredGroups, useGroupTabs } from "@/components/groups/hooks";
import {
	AccessLockedBanner,
	AccessRequiredModal,
	CatalogErrorView,
	EmptyState,
	GroupCard,
	type MetricItem,
} from "@/components/learning";
import { Button } from "@/components/ui/button";
import { ListPageSkeleton } from "@/components/ui/page-skeleton";
import { useSession } from "@/hooks/use-session";
import { normalizeError } from "@/lib/api/errors";
import { fetchAllGroups } from "@/lib/api/groups";
import type { ProfileStats } from "@/lib/api/profile";
import { fetchProfile } from "@/lib/api/profile";
import { pageSeo } from "@/lib/seo";
import { cachedPublic } from "@/lib/ssr-cache";
import { getStudentAccessInfo } from "@/lib/student-access";

// Query keys
const PROFILE_STATS_QUERY_KEY = ["profile", "stats"] as const;

// Stale time configuration
const STALE_TIME = 60_000; // 1 minute

export const Route = createFileRoute("/groups/")({
	head: () =>
		pageSeo({
			title: "Խմբեր — MG Drive",
			description: "Ընտրեք թեմատիկ խումբը և լրացրեք քննական հարցերը՝ բացատրություններով։",
			path: "/groups",
		}),
	pendingComponent: ListPageSkeleton,
	pendingMs: 0,
	staleTime: STALE_TIME,
	errorComponent: CatalogErrorView,
	loader: async () => {
		const res = await cachedPublic("groups-list", () => fetchAllGroups());
		return { groups: res.data ?? [] };
	},
	component: GroupsPage,
});

function GroupsPage() {
	const { groups } = Route.useLoaderData();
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

	const tabs = useGroupTabs(groups);
	const filteredGroups = useFilteredGroups(groups, tabs, activeTab, searchQuery);

	const stats: ProfileStats = profileData || {
		totalTests: 0,
		passedTests: 0,
		failedTests: 0,
		avgScore: 0,
		progressPercent: 0,
		totalGroups: groups.length,
		completedGroups: 0,
	};

	const metrics: MetricItem[] = [
		{
			value: groups.length,
			unit: "թեմա",
			label: "Ընդհանուր խմբեր",
			description: "Ուսումնական բոլոր բաժինները",
		},
		{
			value: stats.completedGroups ?? 0,
			unit: "խումբ",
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
				<div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[760px] h-[360px] bg-gradient-to-br from-primary/8 via-primary/5 to-primary/8 blur-3xl rounded-full" />
				<div className="absolute top-20 right-10 w-72 h-72 bg-primary/5 blur-3xl rounded-full" />
				<div className="absolute top-40 left-10 w-80 h-80 bg-primary/5 blur-3xl rounded-full" />
			</div>

			<div className="container relative z-10 space-y-7 sm:space-y-8">
				<GroupsPageHeader />

				{isRegisteredWithoutAccess && <AccessLockedBanner kind="groups" />}

				<GroupsMetrics metrics={metrics} />

				<GroupsFilters
					tabs={tabs}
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

				<div id="groups-results" role="tabpanel" aria-label="Խմբերի ցանկ" className="w-full">
					{filteredGroups.length === 0 ? (
						<EmptyState
							title="Խմբեր չեն գտնվել"
							description={
								searchQuery
									? `«${searchQuery}» հարցումով խմբեր չեն գտնվել։ Փորձեք փոխել որոնման պարամետրը։`
									: "Տվյալ պահին հասանելի խմբեր չկան։"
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
						<div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
							{filteredGroups.map((g, i) => (
								<GroupCard
									key={g.id}
									group={g}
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
			<AccessRequiredModal open={accessModalOpen} onOpenChange={setAccessModalOpen} kind="groups" />
		</div>
	);
}
