import { useQuery } from "@tanstack/react-query";
import { fetchFaqs } from "@/lib/api/faq";
import type { FaqItemData } from "@/lib/api/types";

const MINUTE_MS = 60_000;
const FAQ_STALE_TIME_MS = 5 * MINUTE_MS;

export type FaqsState = {
	faqs: FaqItemData[];
	isLoading: boolean;
};

const EMPTY_FAQS: FaqItemData[] = [];

/** Public FAQ data backed by React Query. */
export function useFaqs(initialFaqs?: FaqItemData[]): FaqsState {
	const hasInitial = Boolean(initialFaqs && initialFaqs.length > 0);
	const { data: faqs, isLoading } = useQuery({
		queryKey: ["faqs"],
		queryFn: async () => (await fetchFaqs()).data,
		staleTime: FAQ_STALE_TIME_MS,
		...(hasInitial ? { initialData: initialFaqs } : {}),
	});

	return {
		faqs: faqs ?? EMPTY_FAQS,
		isLoading: hasInitial ? false : isLoading,
	};
}
