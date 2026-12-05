import { smoothScrollToY } from "@/hooks/use-lenis";
import type { UserRole } from "./auth-types";

export interface NavItem {
	to: string;
	label: string;
	/** Section element ID on the home page (for smooth in-page scroll & scroll-spy). */
	hash?: string;
	roles?: UserRole[];
}

/** Nav items visible to all users regardless of role. */
const ALL_ROLES_NAV_ITEMS: NavItem[] = [
	{ to: "/", label: "Գլխավոր" },
	{ to: "/#about", hash: "about", label: "Մեր մասին" },
	{ to: "/#program", hash: "program", label: "Ծրագիր" },
	{ to: "/#testimonials", hash: "testimonials", label: "Կարծիքներ" },
	{ to: "/#faq", hash: "faq", label: "ՀՏՀ" },
	{ to: "/contact", label: "Կապ" },
];

/** Groups and Tests are publicly visible in the nav. */
const ROLE_RESTRICTED_NAV_ITEMS: NavItem[] = [
	{ to: "/groups", label: "Խմբեր" },
	{ to: "/tests", label: "Թեստեր" },
];

export const navItems = [...ALL_ROLES_NAV_ITEMS, ...ROLE_RESTRICTED_NAV_ITEMS];

/** Return nav items visible to the given user role. */
export function getVisibleNavItems(userRole?: string | null): NavItem[] {
	return navItems.filter(
		(item) => !item.roles || (userRole && item.roles.includes(userRole as UserRole)),
	);
}

/** Exact active-section logic for route & in-page section links. */
export function isNavItemActive(
	pathname: string,
	linkTo: string,
	activeSectionTo?: string | null,
): boolean {
	const cleanPath = pathname.replace(/\/$/, "") || "/";
	const cleanTo = linkTo.replace(/\/$/, "") || "/";

	if (cleanPath === "/" && activeSectionTo) {
		return cleanTo === activeSectionTo;
	}

	if (cleanTo.startsWith("/#")) {
		return false;
	}

	if (cleanTo === "/") {
		return cleanPath === "/";
	}
	if (cleanTo === "/groups") {
		return cleanPath === "/groups" || cleanPath.startsWith("/groups/");
	}
	if (cleanTo === "/tests") {
		return cleanPath === "/tests" || cleanPath.startsWith("/tests/");
	}
	return cleanPath === cleanTo;
}

/** Scroll to a home page section accounting for the fixed header height. */
export function scrollToHomeSection(
	sectionId?: string,
	options?: { immediate?: boolean },
): boolean {
	if (!sectionId) {
		smoothScrollToY(0, options);
		return true;
	}
	const el = document.getElementById(sectionId);
	if (!el) return false;
	const headerOffset = 84;
	const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
	smoothScrollToY(top, options);
	return true;
}
