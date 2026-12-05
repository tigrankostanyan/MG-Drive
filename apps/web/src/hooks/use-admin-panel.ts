import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type SetStateAction, useCallback, useMemo } from "react";
import type { TabType } from "@/components/admin/types";
import { type AdminQueryOptions, adminQueries } from "@/lib/api/admin-queries";
import { fetchAllGroups } from "@/lib/api/groups";
import type {
	AdminMenuItemData,
	ContactMessageItem,
	GroupData,
	RegistrationItem,
	StudentGroupData,
	TestData,
	UserItem,
} from "@/lib/api/types";

const PASS_RATE_EMPTY = "—";

const EMPTY_GROUPS: GroupData[] = [];
const EMPTY_TESTS: TestData[] = [];
const EMPTY_STUDENTS: UserItem[] = [];
const EMPTY_STUDENT_GROUPS: StudentGroupData[] = [];
const EMPTY_MENU_ITEMS: AdminMenuItemData[] = [];
const EMPTY_REGISTRATIONS: RegistrationItem[] = [];
const EMPTY_CONTACT_MESSAGES: ContactMessageItem[] = [];

export type AdminResource<T> = {
	data: T;
	setData: Dispatch<SetStateAction<T>>;
	ready: boolean;
	isError: boolean;
	retry: () => void;
};

/**
 * Views seed local state from props, so a resource is only `ready` while no fetch is in
 * flight: cached fresh data renders at once, stale data waits for its refetch.
 */
function useAdminResource<T>(
	options: AdminQueryOptions<T>,
	{ enabled, fallback, initialData }: { enabled: boolean; fallback: T; initialData?: T },
): AdminResource<T> {
	const queryClient = useQueryClient();
	const query = useQuery({
		...options,
		enabled,
		...(initialData === undefined ? {} : { initialData }),
	});

	const setData = useCallback<Dispatch<SetStateAction<T>>>(
		(update) => {
			queryClient.setQueryData<T>(options.queryKey, (prev) => {
				if (typeof update !== "function") return update;
				return prev === undefined ? prev : (update as (value: T) => T)(prev);
			});
		},
		[queryClient, options.queryKey],
	);

	const refetch = query.refetch;
	const retry = useCallback(() => {
		void refetch();
	}, [refetch]);

	return {
		data: query.data ?? fallback,
		setData,
		ready: query.data !== undefined && !query.isFetching,
		isError: query.isError,
		retry,
	};
}

/**
 * Sidebar badges and lead notifications need a few lists on every tab, so those load in
 * the background; content-only resources are fetched when their tab is opened.
 */
export function useAdminPanel(activeTab: TabType, initialMenuItems: AdminMenuItemData[]) {
	const queryClient = useQueryClient();
	const inSiteContent = activeTab === "site-content";

	const groups = useAdminResource(adminQueries.groups, {
		enabled: true,
		fallback: EMPTY_GROUPS,
	});
	const tests = useAdminResource(adminQueries.tests, { enabled: true, fallback: EMPTY_TESTS });
	const students = useAdminResource(adminQueries.students, {
		enabled: true,
		fallback: EMPTY_STUDENTS,
	});
	const studentGroups = useAdminResource(adminQueries.studentGroups, {
		enabled: true,
		fallback: EMPTY_STUDENT_GROUPS,
	});
	const menuItems = useAdminResource(adminQueries.menuItems, {
		enabled: true,
		fallback: EMPTY_MENU_ITEMS,
		initialData: initialMenuItems,
	});
	const registrations = useAdminResource(adminQueries.registrations, {
		enabled: true,
		fallback: EMPTY_REGISTRATIONS,
	});
	const contactMessages = useAdminResource(adminQueries.contactMessages, {
		enabled: true,
		fallback: EMPTY_CONTACT_MESSAGES,
	});

	const contact = useAdminResource(adminQueries.contact, {
		enabled: inSiteContent,
		fallback: null,
	});
	const heroSetting = useAdminResource(adminQueries.heroSetting, {
		enabled: inSiteContent,
		fallback: null,
	});
	const aboutSetting = useAdminResource(adminQueries.aboutSetting, {
		enabled: inSiteContent,
		fallback: null,
	});
	const siteSetting = useAdminResource(adminQueries.siteSetting, {
		enabled: inSiteContent,
		fallback: null,
	});
	const programCards = useAdminResource(adminQueries.programCards, {
		enabled: inSiteContent,
		fallback: [],
	});
	const galleries = useAdminResource(adminQueries.galleries, {
		enabled: activeTab === "gallery",
		fallback: [],
	});
	const faqs = useAdminResource(adminQueries.faqs, { enabled: activeTab === "faq", fallback: [] });

	const reloadGroupsMutation = useMutation({
		mutationFn: async () => (await fetchAllGroups()).data,
		onSuccess: (data) => {
			if (data) queryClient.setQueryData(adminQueries.groups.queryKey, data);
		},
	});
	const reloadMutate = reloadGroupsMutation.mutateAsync;
	const reloadGroups = useCallback(async () => {
		await reloadMutate();
	}, [reloadMutate]);

	const groupList = groups.data;
	const studentCount = students.data.length;
	const testCount = tests.data.length;
	const leadCount = registrations.data.length + contactMessages.data.length;
	const stats = useMemo(
		() => ({
			students: studentCount,
			groups: groupList.length,
			tests: testCount,
			questions: groupList.reduce((sum, g) => sum + (g.questionCount ?? 0), 0),
			leads: leadCount,
			passRate: PASS_RATE_EMPTY,
		}),
		[studentCount, groupList, testCount, leadCount],
	);

	return {
		groups,
		tests,
		students,
		studentGroups,
		menuItems,
		registrations,
		contactMessages,
		contact,
		heroSetting,
		aboutSetting,
		siteSetting,
		programCards,
		galleries,
		faqs,
		reloadGroups,
		stats,
	};
}

export type AdminPanel = ReturnType<typeof useAdminPanel>;
