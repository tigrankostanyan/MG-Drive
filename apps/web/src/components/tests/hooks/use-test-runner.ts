import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useCountdown } from "@/hooks/use-countdown";
import { checkTestAnswers } from "@/lib/api/tests";
import type { QuestionData, TestData } from "@/lib/api/types";
import {
	filterReviewQuestions,
	findNextTest,
	getTestTimeLimitMinutes,
	MAX_ANSWER_CHANGES,
	type RevealMap,
} from "@/lib/quiz";
import {
	clearTestRunState,
	loadTestRunState,
	loadWrongQuestionIds,
	saveTestRunState,
	saveWrongQuestionIds,
	type TestRunMode,
} from "@/lib/test-storage";
import type { ReviewFilter, TestRunnerLoaderData } from "../types";
import { useTestResults } from "./use-test-results";

export type { TestRunnerLoaderData } from "../types";

export interface TestRunnerOptions {
	mode?: TestRunMode;
	wrongQuestionIds?: number[];
}

export interface TestRunnerReturn {
	test: TestData;
	questions: QuestionData[];
	isMistakesMode: boolean;
	totalTestQuestions: number;
	current: number;
	setCurrent: Dispatch<SetStateAction<number>>;
	answers: Record<number, number>;
	answerChanges: Record<number, number>;
	finished: boolean;
	isGrading: boolean;
	hasStarted: boolean;
	left: number;
	askSave: boolean;
	isSaving: boolean;
	isSaved: boolean;
	reviewFilter: ReviewFilter;
	setReviewFilter: (filter: ReviewFilter) => void;
	handleSaveResult: (save: boolean) => void;
	correctCount: number;
	wrongCount: number;
	isPassed: boolean;
	timeLimitMinutes: number;
	formattedTimeSpent: string;
	mm: string;
	ss: string;
	question: QuestionData | undefined;
	nextTest: TestData | null;
	filteredQuestions: { q: QuestionData; originalIndex: number }[];
	finishRun: () => void;
	selectAnswer: (questionId: number, optionIndex: number) => void;
	reset: () => void;
}

export function useTestRunner(
	loaderData: TestRunnerLoaderData,
	options?: TestRunnerOptions,
): TestRunnerReturn {
	const test = loaderData.test;
	const timeLimitMinutes = getTestTimeLimitMinutes(test);
	const totalSeconds = timeLimitMinutes * 60;
	const mode: TestRunMode = options?.mode === "mistakes" ? "mistakes" : "full";
	const urlWrongIds = options?.wrongQuestionIds;

	const [storedWrongIds, setStoredWrongIds] = useState<number[]>(() =>
		urlWrongIds && urlWrongIds.length > 0 ? urlWrongIds : [],
	);

	// Hydrate wrong question IDs from localStorage when URL param wasn't supplied.
	useEffect(() => {
		if (mode !== "mistakes") return;
		if (urlWrongIds && urlWrongIds.length > 0) {
			setStoredWrongIds(urlWrongIds);
			return;
		}
		setStoredWrongIds(loadWrongQuestionIds(test.id));
	}, [mode, test.id, urlWrongIds]);

	const baseQuestions = useMemo(() => {
		if (mode !== "mistakes") return loaderData.questions;
		if (storedWrongIds.length === 0) return [];
		const wrongSet = new Set(storedWrongIds);
		return loaderData.questions.filter((q) => wrongSet.has(q.id));
	}, [loaderData.questions, mode, storedWrongIds]);

	const validQuestionIds = useMemo(() => new Set(baseQuestions.map((q) => q.id)), [baseQuestions]);

	const [revealed, setRevealed] = useState<RevealMap>({});
	const [gradeFailed, setGradeFailed] = useState(false);

	const [current, setCurrent] = useState(0);
	const [answers, setAnswers] = useState<Record<number, number>>({});
	const [answerChanges, setAnswerChanges] = useState<Record<number, number>>({});
	const [hasStarted, setHasStarted] = useState(false);
	const [finished, setFinished] = useState(false);
	const [askSave, setAskSave] = useState(false);
	const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
	const [finalElapsedSeconds, setFinalElapsedSeconds] = useState<number | null>(null);
	const deadlineAtRef = useRef<number | null>(null);
	const startedAtRef = useRef<number | null>(null);
	const hydratedRef = useRef(false);

	const questions = useMemo(
		() =>
			baseQuestions.map((q): QuestionData => {
				const r = revealed[q.id];
				if (!r) return q;
				const merged: QuestionData = { ...q, correctAnswerIndex: r.correctAnswerIndex };
				if (r.explanation !== undefined) merged.explanation = r.explanation;
				return merged;
			}),
		[baseQuestions, revealed],
	);

	const { secondsLeft: left, setSecondsLeft } = useCountdown(
		totalSeconds,
		hasStarted && !finished,
		() => {
			setFinalElapsedSeconds(totalSeconds);
			setFinished(true);
			setAskSave(mode === "full");
		},
	);

	// Hydrate persisted active test run after mount (avoids SSR hydration mismatch).
	useEffect(() => {
		if (validQuestionIds.size === 0) return;
		const saved = loadTestRunState(test.id, mode, validQuestionIds, totalSeconds);
		hydratedRef.current = true;
		if (!saved) return;

		setCurrent(saved.current);
		setAnswers(saved.answers);
		setAnswerChanges(saved.answerChanges);
		setHasStarted(saved.hasStarted);
		deadlineAtRef.current = saved.deadlineAt;
		if (saved.hasStarted) {
			startedAtRef.current =
				saved.deadlineAt !== null
					? saved.deadlineAt - totalSeconds * 1000
					: Date.now() - Math.max(0, totalSeconds - saved.secondsLeft) * 1000;
		}
		setSecondsLeft(saved.secondsLeft);

		if (saved.hasStarted && saved.secondsLeft <= 0) {
			setFinalElapsedSeconds(totalSeconds);
			setFinished(true);
			setAskSave(mode === "full");
		}
	}, [test.id, mode, validQuestionIds, totalSeconds, setSecondsLeft]);

	// Persist active test run to sessionStorage so refresh keeps answers and timer.
	useEffect(() => {
		if (!hydratedRef.current || validQuestionIds.size === 0) return;
		if (finished) {
			clearTestRunState(test.id, mode);
			return;
		}
		if (!hasStarted && current === 0 && Object.keys(answers).length === 0) return;

		saveTestRunState({
			testId: test.id,
			mode,
			current,
			answers,
			answerChanges,
			hasStarted,
			deadlineAt: deadlineAtRef.current,
			secondsLeft: left,
			updatedAt: Date.now(),
		});
	}, [
		test.id,
		mode,
		validQuestionIds.size,
		current,
		answers,
		answerChanges,
		hasStarted,
		finished,
		left,
	]);

	const elapsedSeconds =
		finalElapsedSeconds !== null ? finalElapsedSeconds : Math.max(0, totalSeconds - left);

	const { isSaving, isSaved, setIsSaved, handleSaveResult, correctCount, wrongCount, isPassed } =
		useTestResults({
			testId: test?.id,
			questions,
			answers,
			totalSeconds,
			timeLeftSeconds: Math.max(0, totalSeconds - elapsedSeconds),
			setAskSave,
		});

	const isGrading =
		finished && !gradeFailed && questions.length > 0 && Object.keys(revealed).length === 0;

	useEffect(() => {
		if (!isGrading || test?.id === undefined) return;
		let cancelled = false;
		checkTestAnswers(test.id, answers, elapsedSeconds)
			.then((results) => {
				if (cancelled) return;
				const next: RevealMap = {};
				for (const r of results) {
					if (r.found && r.correctAnswerIndex !== undefined) {
						next[r.id] = { correctAnswerIndex: r.correctAnswerIndex, explanation: r.explanation };
					}
				}
				setRevealed(next);

				// Persist wrongly answered question IDs for "Կրկնել սխալները".
				const wrongIds = baseQuestions
					.filter((q) => {
						const ans = answers[q.id];
						const rev = next[q.id];
						return ans !== undefined && rev !== undefined && ans !== rev.correctAnswerIndex - 1;
					})
					.map((q) => q.id);
				saveWrongQuestionIds(test.id, wrongIds);
			})
			.catch(() => {
				if (cancelled) return;
				setGradeFailed(true);
				setAskSave(false);
				toast.error("Չհաջողվեց ստուգել պատասխանները");
			});
		return () => {
			cancelled = true;
		};
	}, [isGrading, test?.id, answers, elapsedSeconds, baseQuestions]);

	const reset = useCallback(() => {
		clearTestRunState(test.id, mode);
		deadlineAtRef.current = null;
		startedAtRef.current = null;
		setFinalElapsedSeconds(null);
		setCurrent(0);
		setAnswers({});
		setAnswerChanges({});
		setHasStarted(false);
		setFinished(false);
		setSecondsLeft(totalSeconds);
		setAskSave(false);
		setIsSaved(false);
		setReviewFilter("all");
		setRevealed({});
		setGradeFailed(false);
	}, [test.id, mode, totalSeconds, setSecondsLeft, setIsSaved]);

	const remainingSeconds = Math.max(0, left);
	const mm = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
	const ss = String(remainingSeconds % 60).padStart(2, "0");
	const spentM = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
	const spentS = String(elapsedSeconds % 60).padStart(2, "0");
	const formattedTimeSpent = `${spentM}:${spentS}`;
	const question = questions[current];

	const nextTest = useMemo(
		() => findNextTest(loaderData.allTests, test?.id),
		[loaderData.allTests, test?.id],
	);

	const finishRun = useCallback(() => {
		const computedElapsed =
			hasStarted && startedAtRef.current !== null
				? Math.min(
						totalSeconds,
						Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)),
					)
				: Math.max(0, totalSeconds - left);
		setFinalElapsedSeconds(computedElapsed);
		setSecondsLeft(Math.max(0, totalSeconds - computedElapsed));
		setFinished(true);
		setAskSave(mode === "full");
	}, [hasStarted, totalSeconds, left, setSecondsLeft, mode]);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Enter") {
				if (!finished && question && answers[question.id] !== undefined) {
					if (current === questions.length - 1) {
						finishRun();
					} else {
						setCurrent((c) => c + 1);
					}
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [finished, question, answers, current, questions.length, finishRun]);

	const filteredQuestions = useMemo(
		() => filterReviewQuestions(questions, answers, reviewFilter),
		[questions, answers, reviewFilter],
	);

	const selectAnswer = (questionId: number, idx: number) => {
		if (!hasStarted) {
			const now = Date.now();
			setHasStarted(true);
			startedAtRef.current = now;
			deadlineAtRef.current = now + left * 1000;
		}

		const currentAnswer = answers[questionId];
		const changesUsed = answerChanges[questionId] ?? 0;

		// Same option selected again: do nothing
		if (currentAnswer === idx) return;

		// If already answered previously and reached maximum changes, ignore
		if (currentAnswer !== undefined && changesUsed >= MAX_ANSWER_CHANGES) {
			return;
		}

		// If this is a change from an existing answer, increment change count
		if (currentAnswer !== undefined) {
			setAnswerChanges((prev) => ({
				...prev,
				[questionId]: (prev[questionId] ?? 0) + 1,
			}));
		}

		setAnswers((a) => ({ ...a, [questionId]: idx }));
	};

	return {
		test,
		questions,
		isMistakesMode: mode === "mistakes",
		totalTestQuestions: loaderData.questions.length,
		current,
		setCurrent,
		answers,
		answerChanges,
		finished,
		isGrading,
		hasStarted,
		left,
		askSave,
		isSaving,
		isSaved,
		reviewFilter,
		setReviewFilter,
		handleSaveResult,
		correctCount,
		wrongCount,
		isPassed,
		timeLimitMinutes,
		formattedTimeSpent,
		mm,
		ss,
		question,
		nextTest,
		filteredQuestions,
		finishRun,
		selectAnswer,
		reset,
	};
}
