export interface CatalogTabOption {
	id: string;
	label: string;
	min?: number;
	max?: number;
}

export interface CatalogFilterConfig<T extends { number: number }> {
	tabs: CatalogTabOption[];
	fallbackTabs?: CatalogTabOption[];
	activeTab: string;
	searchQuery: string;
	stripPattern: RegExp;
	keywordOnlyPattern: RegExp;
	buildRepresentations: (num: number) => string[];
	matchesExtra?: (item: T, raw: string, stripped: string) => boolean;
}

export function filterCatalogItems<T extends { number: number }>(
	items: T[],
	{
		tabs,
		fallbackTabs,
		activeTab,
		searchQuery,
		stripPattern,
		keywordOnlyPattern,
		buildRepresentations,
		matchesExtra,
	}: CatalogFilterConfig<T>,
): T[] {
	const raw = searchQuery.trim().toLowerCase();
	if (!raw) {
		const currentTab =
			tabs.find((t) => t.id === activeTab) ?? fallbackTabs?.find((t) => t.id === activeTab);
		if (!currentTab || currentTab.id === "all") return items;
		const min = currentTab.min ?? 1;
		const max = currentTab.max ?? items.length;
		return items.filter((item) => item.number >= min && item.number <= max);
	}

	const numMatch = raw.match(/\d+/);
	const targetNum = numMatch ? Number.parseInt(numMatch[0], 10) : null;
	const stripped = raw.replace(stripPattern, "").trim();

	const matches = items.filter((item) => {
		const numStr = String(item.number);
		if (targetNum !== null && (item.number === targetNum || numStr.startsWith(String(targetNum)))) {
			return true;
		}
		if (numStr.includes(raw)) return true;

		if (buildRepresentations(item.number).some((r) => r.includes(raw) || raw.includes(r))) {
			return true;
		}

		if (stripped && (numStr === stripped || numStr.includes(stripped))) return true;
		if (matchesExtra?.(item, raw, stripped)) return true;
		if (!stripped && !targetNum && keywordOnlyPattern.test(raw)) return true;

		return false;
	});

	if (targetNum !== null) {
		return [...matches].sort((a, b) => {
			if (a.number === targetNum && b.number !== targetNum) return -1;
			if (b.number === targetNum && a.number !== targetNum) return 1;
			return a.number - b.number;
		});
	}

	return matches;
}
