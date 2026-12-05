import { useMemo } from "react";
import type { TestData } from "@/lib/api/types";
import { type CatalogTabOption, filterCatalogItems } from "@/lib/catalog-filter";

export type TestTabOption = CatalogTabOption;

export const TEST_TABS: TestTabOption[] = [
	{ id: "all", label: "Բոլորը (50)" },
	{ id: "1-15", label: "1 — 15", min: 1, max: 15 },
	{ id: "16-30", label: "16 — 30", min: 16, max: 30 },
	{ id: "31-45", label: "31 — 45", min: 31, max: 45 },
	{ id: "46-50", label: "46 — 50", min: 46, max: 50 },
];

const TEST_TAB_BUCKET_SIZE = 15;
const TEST_STRIP_RE = /(?:թեստ|տեստ|test|տոմս|հարց|№|#|-|րդ)/gi;
const TEST_KEYWORD_RE = /(?:թեստ|տեստ|test|տոմս)/i;

const buildTestReps = (n: number) => [
	`թեստ ${n}`,
	`թեստ № ${n}`,
	`թեստ №${n}`,
	`թեստ #${n}`,
	`տեստ ${n}`,
	`test ${n}`,
	`տոմս ${n}`,
];

export function buildTestTabs(totalTests: number): TestTabOption[] {
	const tabs: TestTabOption[] = [{ id: "all", label: `Բոլորը (${totalTests})` }];
	for (let start = 1; start <= totalTests; start += TEST_TAB_BUCKET_SIZE) {
		const end = Math.min(totalTests, start + TEST_TAB_BUCKET_SIZE - 1);
		tabs.push({ id: `${start}-${end}`, label: `${start} — ${end}`, min: start, max: end });
	}
	return tabs;
}

export function useFilteredTests(
	tests: TestData[],
	activeTab: string,
	searchQuery: string,
): TestData[] {
	return useMemo(
		() =>
			filterCatalogItems(tests, {
				tabs: buildTestTabs(tests.length),
				fallbackTabs: TEST_TABS,
				activeTab,
				searchQuery,
				stripPattern: TEST_STRIP_RE,
				keywordOnlyPattern: TEST_KEYWORD_RE,
				buildRepresentations: buildTestReps,
				matchesExtra: (t, raw) => {
					const titleLower = t.title?.toLowerCase() ?? "";
					return Boolean(titleLower && (titleLower.includes(raw) || raw.includes(titleLower)));
				},
			}),
		[tests, activeTab, searchQuery],
	);
}
