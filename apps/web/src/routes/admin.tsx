import { createFileRoute, useLoaderData, useNavigate, useSearch } from "@tanstack/react-router";
import { Suspense, useEffect, useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminPendingComponent, TabSkeleton } from "@/components/admin/AdminSkeletons";
import { AdminTabContent } from "@/components/admin/AdminTabContent";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import {
	type AdminSection,
	SETTINGS_SECTIONS,
	type SettingsSection,
	SITE_CONTENT_SECTIONS,
	type SiteContentSection,
} from "@/components/admin/settings/settingsSections";
import type { TabType } from "@/components/admin/types";
import { useAdminNotifications } from "@/hooks/use-admin-notifications";
import { useAdminPanel } from "@/hooks/use-admin-panel";
import { fetchMenuItems } from "@/lib/api/admin-menu";
import { requireAuth } from "@/lib/auth-guard";
import { privateSeo } from "@/lib/seo";

const TAB_KEYS: TabType[] = [
	"dashboard",
	"student-analytics",
	"student-groups",
	"tests",
	"groups",
	"students",
	"registrations",
	"site-content",
	"gallery",
	"faq",
	"settings",
];

type AdminSearch = { tab?: TabType; section?: AdminSection | undefined };

function parseTab(value: unknown): TabType {
	return typeof value === "string" && (TAB_KEYS as readonly string[]).includes(value)
		? (value as TabType)
		: "dashboard";
}

function parseSettingsSection(value: unknown): SettingsSection | undefined {
	return typeof value === "string" && (SETTINGS_SECTIONS as readonly string[]).includes(value)
		? (value as SettingsSection)
		: undefined;
}

function parseSiteContentSection(value: unknown): SiteContentSection | undefined {
	return typeof value === "string" && (SITE_CONTENT_SECTIONS as readonly string[]).includes(value)
		? (value as SiteContentSection)
		: undefined;
}

export const Route = createFileRoute("/admin")({
	beforeLoad: () => requireAuth({ requireRole: ["admin"] }),
	validateSearch: (search: Record<string, unknown>): AdminSearch => {
		const tab = parseTab(search["tab"]);
		if (tab === "settings") {
			const migratedContent = parseSiteContentSection(search["section"]);
			if (migratedContent) return { tab: "site-content", section: migratedContent };
			const section = parseSettingsSection(search["section"]);
			return section ? { tab, section } : { tab };
		}
		if (tab === "site-content") {
			const section = parseSiteContentSection(search["section"]);
			return section ? { tab, section } : { tab };
		}
		return { tab };
	},
	head: () =>
		privateSeo(
			"Ադմին Վահանակ — MG Drive",
			"MG Drive վարման դպրոցի կառավարման ժամանակակից համկանարգ",
		),
	loader: async () => ({
		menuItems: await fetchMenuItems()
			.then((res) => res.data ?? [])
			.catch(() => []),
	}),
	pendingComponent: AdminPendingComponent,
	component: AdminPage,
});

function AdminPage() {
	const { tab, section } = useSearch({ from: "/admin" });
	const navigate = useNavigate();
	const activeTab: TabType = tab ?? "dashboard";
	const [sidebarOpen, setSidebarOpen] = useState(false);

	const selectTab = (next: TabType) => {
		setSidebarOpen(false);
		void navigate({
			to: "/admin",
			search: (prev) => ({
				tab: next,
				section:
					next === "settings" && parseSettingsSection(prev.section)
						? prev.section
						: next === "site-content" && parseSiteContentSection(prev.section)
							? prev.section
							: undefined,
			}),
		});
	};

	const selectSection = (next: AdminSection) => {
		const targetTab: TabType = parseSettingsSection(next) ? "settings" : "site-content";
		void navigate({ to: "/admin", search: { tab: targetTab, section: next } });
	};

	const { menuItems: initialMenuItems } = useLoaderData({ from: "/admin" });
	const panel = useAdminPanel(activeTab, initialMenuItems);
	const notifications = useAdminNotifications(panel.registrations.data, panel.contactMessages.data);

	useEffect(() => {
		if (activeTab === "registrations") {
			notifications.markAllSeen();
		}
	}, [activeTab, notifications.markAllSeen]);

	useEffect(() => {
		if (!sidebarOpen) return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setSidebarOpen(false);
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.body.style.overflow = prevOverflow;
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [sidebarOpen]);

	return (
		<div className="min-h-screen w-full flex flex-col md:flex-row bg-[#F4F7FE] text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100 antialiased selection:bg-accent/100 selection:text-white">
			<AdminSidebar
				activeTab={activeTab}
				onSelectTab={selectTab}
				groups={panel.groups.data}
				tests={panel.tests.data}
				students={panel.students.data}
				unseenLeadsCount={notifications.unseenCount}
				studentGroups={panel.studentGroups.data}
				menuItems={panel.menuItems.data}
				onMenuItemsChange={panel.menuItems.setData}
				open={sidebarOpen}
				onClose={() => setSidebarOpen(false)}
			/>
			<div className="flex-1 min-h-screen flex flex-col w-full min-w-0 bg-[#F4F7FE] dark:bg-[#0B0F17]">
				<AdminTopbar
					activeTab={activeTab}
					onSelectTab={selectTab}
					notifications={notifications}
					onOpenSidebar={() => setSidebarOpen(true)}
				/>
				<main
					id="main-content"
					className="flex-1 p-3 sm:p-6 md:p-10 overflow-y-auto no-scrollbar overflow-x-hidden space-y-6"
				>
					<Suspense fallback={<TabSkeleton tab={activeTab} />}>
						<div className="tab-content-enter space-y-6">
							<AdminTabContent
								tab={activeTab}
								section={section}
								panel={panel}
								onSelectTab={selectTab}
								onSelectSection={selectSection}
							/>
						</div>
					</Suspense>
				</main>
			</div>
		</div>
	);
}
