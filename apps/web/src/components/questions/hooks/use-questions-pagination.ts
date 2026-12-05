import { useClientPagination } from "@/hooks/use-client-pagination";
import type { QuestionData } from "@/lib/api/types";
import { DEFAULT_QUESTIONS_ITEMS_PER_PAGE } from "../questionsConstants";

export interface UseQuestionsPaginationProps {
	questions: QuestionData[];
	defaultPerPage?: number;
	resetKey?: number | string;
}

export function useQuestionsPagination({
	questions,
	defaultPerPage = DEFAULT_QUESTIONS_ITEMS_PER_PAGE,
	resetKey,
}: UseQuestionsPaginationProps) {
	const { paginatedItems, ...rest } = useClientPagination({
		items: questions,
		defaultPerPage,
		resetKey,
	});
	return { ...rest, paginatedQuestions: paginatedItems };
}
