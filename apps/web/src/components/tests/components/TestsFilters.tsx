import { LearningFilters } from "@/components/learning";
import type { TestTabOption } from "@/components/tests/hooks/use-filtered-tests";

interface TestsFiltersProps {
	tabs: TestTabOption[];
	activeTab: string;
	searchQuery: string;
	onTabChange: (tabId: string) => void;
	onSearchChange: (query: string) => void;
}

export function TestsFilters(props: TestsFiltersProps) {
	return (
		<LearningFilters
			{...props}
			tabListLabel="Թեստերի բաժիններ"
			controlsId="tests-results"
			searchPlaceholder="Որոնել թեստ (օր.՝ 8, տոմս 12)..."
			searchAriaLabel="Որոնել թեստ"
		/>
	);
}
