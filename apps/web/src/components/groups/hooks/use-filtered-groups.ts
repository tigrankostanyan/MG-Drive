import { useMemo } from "react";
import type { GroupItem } from "@/lib/api/types";
import { filterCatalogItems } from "@/lib/catalog-filter";
import type { GroupTabOption } from "./use-groups-search";

const GROUP_STRIP_RE = /(?:խումբ|xumb|group|թեմա|№|#|-|րդ)/gi;
const GROUP_KEYWORD_RE = /(?:խումբ|xumb|group|թեմա)/i;

const buildGroupReps = (n: number) => [
	`խումբ ${n}`,
	`խումբ #${n}`,
	`խումբ № ${n}`,
	`խումբ №${n}`,
	`xumb ${n}`,
	`group ${n}`,
	`թեմա ${n}`,
];

function matchesGroupText(g: GroupItem, raw: string, stripped: string): boolean {
	const titleLower = g.title?.toLowerCase() ?? "";
	const textLower = g.text?.toLowerCase() ?? "";
	if (titleLower.includes(raw) || textLower.includes(raw)) return true;
	if (stripped && (titleLower.includes(stripped) || textLower.includes(stripped))) return true;

	if (Array.isArray(g.questions) && g.questions.length > 0) {
		const matchedQuestion = g.questions.some((qItem) => {
			const qText = qItem.question?.toLowerCase() ?? "";
			return qText.includes(raw) || Boolean(stripped && qText.includes(stripped));
		});
		if (matchedQuestion) return true;
	}

	const tokens = raw.split(/\s+/).filter(Boolean);
	if (tokens.length > 1) {
		return tokens.every((token) => {
			const clean = token.replace(/[#№-]/g, "").trim();
			if (!clean) return true;
			if (String(g.number) === clean) return true;
			if (titleLower.includes(clean) || textLower.includes(clean)) return true;
			return Boolean(g.questions?.some((q) => q.question?.toLowerCase().includes(clean)));
		});
	}

	return false;
}

export function useFilteredGroups(
	groups: GroupItem[],
	tabs: GroupTabOption[],
	activeTab: string,
	searchQuery: string,
): GroupItem[] {
	return useMemo(
		() =>
			filterCatalogItems(groups, {
				tabs,
				activeTab,
				searchQuery,
				stripPattern: GROUP_STRIP_RE,
				keywordOnlyPattern: GROUP_KEYWORD_RE,
				buildRepresentations: buildGroupReps,
				matchesExtra: matchesGroupText,
			}),
		[groups, tabs, activeTab, searchQuery],
	);
}
