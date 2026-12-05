import { type Dispatch, type SetStateAction, useState } from "react";
import { QuestionsPanel, useQuestionManager } from "@/components/questions";
import type { GroupData } from "@/lib/api/types";
import { GroupQuestionsListView } from "./group-questions/GroupQuestionsListView";
import { useGroupList } from "./group-questions/useGroupList";

export function GroupQuestionsManagerView({
	groups,
	onChange,
	onReload,
}: {
	groups: GroupData[];
	onChange: Dispatch<SetStateAction<GroupData[]>>;
	onReload: () => void;
}) {
	const [expandedGroupId, setExpandedGroupId] = useState<number | null>(null);
	const list = useGroupList({ groups, onChange, onReload, expandedGroupId });
	const editor = useQuestionManager({
		tableName: "groups",
		expandedId: expandedGroupId,
		setExpandedId: setExpandedGroupId,
	});

	const orderedGroups = list.filteredGroups.length > 0 ? list.filteredGroups : groups;
	const currentIndex = expandedGroupId
		? orderedGroups.findIndex((g) => g.id === expandedGroupId)
		: -1;
	const currentGroup = currentIndex >= 0 ? orderedGroups[currentIndex] : null;
	const prevGroup = currentIndex > 0 ? orderedGroups[currentIndex - 1] : null;
	const nextGroup =
		currentIndex >= 0 && currentIndex < orderedGroups.length - 1
			? orderedGroups[currentIndex + 1]
			: null;

	const groupLabel = (g: GroupData) => {
		const base = `Խումբ #${g.number ?? g.id}`;
		const cleanTitle = g.title?.trim();
		if (!cleanTitle || /^Խումբ(\s*#?\d+)?$/i.test(cleanTitle)) return base;
		return `${base} · ${cleanTitle}`;
	};

	return (
		<div className="space-y-6">
			{expandedGroupId ? (
				<QuestionsPanel
					rowId={expandedGroupId}
					title={
						currentGroup
							? `${groupLabel(currentGroup)}-ի հարցաշար`
							: `Խումբ #${expandedGroupId}-ի հարցաշար`
					}
					emptyText="Այս խմբում հարցեր չկան"
					radioName="groupCorrectAnswer"
					optionsLayout="stack"
					editor={editor}
					onBack={() => setExpandedGroupId(null)}
					prevItem={
						prevGroup
							? {
									label: `Նախորդը՝ ${groupLabel(prevGroup)}`,
									onSelect: () => void editor.loadQuestions(prevGroup.id),
								}
							: null
					}
					nextItem={
						nextGroup
							? {
									label: `Հաջորդը՝ ${groupLabel(nextGroup)}`,
									onSelect: () => void editor.loadQuestions(nextGroup.id),
								}
							: null
					}
				/>
			) : (
				<GroupQuestionsListView list={list} loadGroupQuestions={editor.loadQuestions} />
			)}
		</div>
	);
}
