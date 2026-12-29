import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { saveGroupProgress } from "@/lib/api/groups";
import { logger } from "@/lib/observability/logger";

const SAVE_DEBOUNCE_MS = 800;

export function useGroupProgress(groupId: string, answers: Record<number, number>) {
	const initialAnswersRef = useRef(answers);
	const initialGroupRef = useRef(groupId);
	const queryClient = useQueryClient();

	useEffect(() => {
		if (initialGroupRef.current !== groupId) {
			initialGroupRef.current = groupId;
			initialAnswersRef.current = answers;
			return;
		}
		if (answers === initialAnswersRef.current || Object.keys(answers).length === 0) return;
		const timer = setTimeout(() => {
			saveGroupProgress(groupId, answers)
				.then(() => {
					void queryClient.invalidateQueries({ queryKey: ["profile"] });
				})
				.catch((err) => {
					logger.error("progress.save_failed", "Failed to save progress", { error: err });
					toast.error("Առաջընթացը չպահպանվեց", {
						description: `Խնդրում ենք ստուգել ձեր ինտերնետային կապը: ${err.message || ""}`,
					});
				});
		}, SAVE_DEBOUNCE_MS);
		return () => clearTimeout(timer);
	}, [answers, groupId, queryClient]);
}
