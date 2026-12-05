import type { GroupTabOption } from "@/components/groups/hooks/use-groups-search";
import { LearningFilters } from "@/components/learning";

interface GroupsFiltersProps {
	tabs: GroupTabOption[];
	activeTab: string;
	searchQuery: string;
	onTabChange: (tabId: string) => void;
	onSearchChange: (query: string) => void;
}

export function GroupsFilters(props: GroupsFiltersProps) {
	return (
		<LearningFilters
			{...props}
			tabListLabel="Խմբերի բաժիններ"
			controlsId="groups-results"
			searchPlaceholder="Որոնել թեմա կամ № (օր.՝ 4, նշաններ)..."
			searchAriaLabel="Որոնել թեմա"
		/>
	);
}
