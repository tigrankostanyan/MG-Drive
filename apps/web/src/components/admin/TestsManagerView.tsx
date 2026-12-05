import { type Dispatch, type SetStateAction, useState } from "react";
import { QuestionsPanel, useQuestionManager } from "@/components/questions";
import type { TestData } from "@/lib/api/types";
import { TestsListView } from "./tests/TestsListView";
import { useTestsList } from "./tests/useTestsList";

export function TestsManagerView({
	tests,
	onChange,
}: {
	tests: TestData[];
	onChange: Dispatch<SetStateAction<TestData[]>>;
}) {
	const [expandedTestId, setExpandedTestId] = useState<number | null>(null);
	const list = useTestsList({ tests, onChange });
	const editor = useQuestionManager({
		tableName: "tests",
		expandedId: expandedTestId,
		setExpandedId: setExpandedTestId,
	});

	const orderedTests = list.filteredTests.length > 0 ? list.filteredTests : tests;
	const currentIndex = expandedTestId ? orderedTests.findIndex((t) => t.id === expandedTestId) : -1;
	const currentTest = currentIndex >= 0 ? orderedTests[currentIndex] : null;
	const prevTest = currentIndex > 0 ? orderedTests[currentIndex - 1] : null;
	const nextTest =
		currentIndex >= 0 && currentIndex < orderedTests.length - 1
			? orderedTests[currentIndex + 1]
			: null;

	const testLabel = (t: TestData) => `Թեստ #${t.number ?? t.id}`;

	return (
		<div className="space-y-6">
			{expandedTestId ? (
				<QuestionsPanel
					rowId={expandedTestId}
					title={
						currentTest
							? `${testLabel(currentTest)}-ի հարցաշար`
							: `Թեստ #${expandedTestId}-ի հարցաշար`
					}
					emptyText="Այս թեստում հարցեր չկան"
					radioName="testCorrectAnswer"
					optionsLayout="stack"
					editor={editor}
					onBack={() => setExpandedTestId(null)}
					prevItem={
						prevTest
							? {
									label: `Նախորդը՝ ${testLabel(prevTest)}`,
									onSelect: () => void editor.loadQuestions(prevTest.id),
								}
							: null
					}
					nextItem={
						nextTest
							? {
									label: `Հաջորդը՝ ${testLabel(nextTest)}`,
									onSelect: () => void editor.loadQuestions(nextTest.id),
								}
							: null
					}
				/>
			) : (
				<TestsListView list={list} loadTestQuestions={editor.loadQuestions} />
			)}
		</div>
	);
}
