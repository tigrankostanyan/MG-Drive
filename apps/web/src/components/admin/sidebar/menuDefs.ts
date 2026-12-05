import {
	BookOpen,
	ClipboardList,
	FileCheck,
	FileQuestion,
	Globe,
	HelpCircle,
	Images,
	LayoutDashboard,
	type LucideIcon,
	TrendingUp,
	Users,
} from "lucide-react";
import type { GroupData, StudentGroupData, TestData, UserItem } from "@/lib/api/types";

/* Default sortable sidebar tabs (`settings` is pinned in footer). */
export const MENU_TAB_KEYS = [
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
] as const;

export type MenuTabKey = (typeof MENU_TAB_KEYS)[number];

export function isMenuTabKey(key: string): key is MenuTabKey {
	return (MENU_TAB_KEYS as readonly string[]).includes(key);
}

export type MenuDef = {
	label: string;
	icon: LucideIcon;
	badge?: number;
	isPillBadge?: boolean;
};

export function buildMenuDefs({
	groups,
	tests,
	students,
	unseenLeadsCount,
	studentGroups,
}: {
	groups: GroupData[];
	tests: TestData[];
	students: UserItem[];
	unseenLeadsCount: number;
	studentGroups: StudentGroupData[];
}): Record<MenuTabKey, MenuDef> {
	return {
		dashboard: { label: "Ընդհանուր", icon: LayoutDashboard },
		"student-analytics": {
			label: "Անալիտիկա",
			icon: TrendingUp,
		},
		"student-groups": {
			label: "Ուս. խմբեր",
			icon: BookOpen,
			badge: studentGroups.length,
		},
		tests: { label: "Թեստեր", icon: FileCheck, badge: tests.length },
		groups: { label: "Խմբեր", icon: FileQuestion, badge: groups.length },
		students: { label: "Ուսանողներ", icon: Users, badge: students.length },
		registrations: {
			label: "Հայտեր",
			icon: ClipboardList,
			badge: unseenLeadsCount,
			isPillBadge: true,
		},
		"site-content": { label: "Կայքի կոնտենտ", icon: Globe },
		faq: { label: "ՀՏՀ հարցեր", icon: HelpCircle },
		gallery: { label: "Պատկերասրահ", icon: Images },
	};
}
