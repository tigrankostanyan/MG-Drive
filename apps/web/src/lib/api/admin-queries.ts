import { queryOptions } from "@tanstack/react-query";
import type { AboutSettingItem } from "@/lib/api/about-setting";
import { getAboutSetting } from "@/lib/api/about-setting";
import { fetchMenuItems } from "@/lib/api/admin-menu";
import { fetchContactInfo, fetchContactMessages } from "@/lib/api/contact";
import { fetchFaqs } from "@/lib/api/faq";
import { fetchGalleries } from "@/lib/api/gallery";
import { fetchGroupMetadata } from "@/lib/api/groups";
import type { HeroSettingItem } from "@/lib/api/hero-setting";
import { getHeroSetting } from "@/lib/api/hero-setting";
import { fetchProgramCards } from "@/lib/api/program-card";
import { fetchRegistrations } from "@/lib/api/registrations";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import { getSiteSetting } from "@/lib/api/site-setting";
import { fetchAllStudentGroups } from "@/lib/api/student-groups";
import { fetchAllTests } from "@/lib/api/tests";
import type {
	AdminMenuItemData,
	ContactItem,
	ContactMessageItem,
	FaqItemData,
	GalleryItem,
	GroupData,
	ProgramCardItem,
	RegistrationItem,
	StudentGroupData,
	TestData,
	UserItem,
} from "@/lib/api/types";
import { fetchUsers } from "@/lib/api/users";

const ADMIN_STALE_TIME_MS = 30_000;

type Fetcher<T> = () => Promise<{ data: T | null | undefined }>;

function adminResource<T>(name: string, fetcher: Fetcher<T>, fallback: T) {
	return queryOptions({
		queryKey: ["admin", name] as const,
		queryFn: async (): Promise<T> => (await fetcher()).data ?? fallback,
		staleTime: ADMIN_STALE_TIME_MS,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
	});
}

export type AdminQueryOptions<T> = ReturnType<typeof adminResource<T>>;

export const adminQueries = {
	groups: adminResource<GroupData[]>("groups", fetchGroupMetadata, []),
	tests: adminResource<TestData[]>("tests", fetchAllTests, []),
	students: adminResource<UserItem[]>("students", fetchUsers, []),
	studentGroups: adminResource<StudentGroupData[]>("student-groups", fetchAllStudentGroups, []),
	menuItems: adminResource<AdminMenuItemData[]>("menu-items", fetchMenuItems, []),
	registrations: adminResource<RegistrationItem[]>("registrations", fetchRegistrations, []),
	contactMessages: adminResource<ContactMessageItem[]>(
		"contact-messages",
		fetchContactMessages,
		[],
	),
	contact: adminResource<ContactItem | null>("contact", fetchContactInfo, null),
	heroSetting: adminResource<HeroSettingItem | null>("hero-setting", getHeroSetting, null),
	aboutSetting: adminResource<AboutSettingItem | null>("about-setting", getAboutSetting, null),
	siteSetting: adminResource<SiteSettingItem | null>("site-setting", getSiteSetting, null),
	programCards: adminResource<ProgramCardItem[]>("program-cards", fetchProgramCards, []),
	galleries: adminResource<GalleryItem[]>("galleries", fetchGalleries, []),
	faqs: adminResource<FaqItemData[]>("faqs", fetchFaqs, []),
};
