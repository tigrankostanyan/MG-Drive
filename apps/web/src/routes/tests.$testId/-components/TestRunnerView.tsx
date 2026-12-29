import { Link } from "@tanstack/react-router";
import { AlertOctagon, ArrowRight } from "lucide-react";
import { type TestRunnerLoaderData, useTestRunner } from "@/components/tests";
import { TestResultsScreen } from "@/components/tests/components/TestResultsScreen";
import { TestRunnerActiveView } from "@/components/tests/components/TestRunnerActiveView";
import { Button } from "@/components/ui/button";
import { QuizPageSkeleton } from "@/components/ui/page-skeleton";
import type { TestRunMode } from "@/lib/test-storage";

/** The two test views (results review and active run) for one test. */
export function TestRunnerView({
	loaderData,
	mode = "full",
	wrongQuestionIds,
}: {
	loaderData: TestRunnerLoaderData;
	mode?: TestRunMode;
	wrongQuestionIds?: number[];
}) {
	const runner = useTestRunner(loaderData, {
		mode,
		...(wrongQuestionIds ? { wrongQuestionIds } : {}),
	});
	const {
		test,
		questions,
		isMistakesMode,
		totalTestQuestions,
		current,
		setCurrent,
		answers,
		answerChanges,
		finished,
		isGrading,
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
		nextTest,
		filteredQuestions,
		finishRun,
		selectAnswer,
		reset,
	} = runner;

	if (isGrading) return <QuizPageSkeleton />;

	if (isMistakesMode && questions.length === 0) {
		return (
			<div className="w-full min-h-[calc(100dvh-5rem)] bg-[#F8FAFC] dark:bg-[#0B0F19] py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
				<div className="max-w-md w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-4 shadow-xs">
					<div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
						<AlertOctagon className="size-6" />
					</div>
					<h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
						Սխալ պատասխանված հարցեր չեն գտնվել
					</h2>
					<p className="text-sm text-slate-600 dark:text-slate-400">
						Այս թեստի համար պահպանված սխալ հարցեր չկան։ Կարող եք անցնել ամբողջական թեստը։
					</p>
					<div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
						<Button asChild variant="primary" size="sm" className="rounded-xl">
							<Link to="/tests/$testId" params={{ testId: String(test.id) }}>
								<span>Անցնել ամբողջական թեստը</span>
								<ArrowRight className="size-4 ml-1" />
							</Link>
						</Button>
						<Button asChild variant="outline" size="sm" className="rounded-xl">
							<Link to="/profile">Վերադառնալ պրոֆիլ</Link>
						</Button>
					</div>
				</div>
			</div>
		);
	}

	// VIEW 1: RESULTS & DETAILED REVIEW SCREEN
	if (finished) {
		return (
			<TestResultsScreen
				test={test}
				questions={questions}
				answers={answers}
				filteredQuestions={filteredQuestions}
				correctCount={correctCount}
				wrongCount={wrongCount}
				isPassed={isPassed}
				timeLimitMinutes={timeLimitMinutes}
				formattedTimeSpent={formattedTimeSpent}
				askSave={askSave}
				isSaving={isSaving}
				isSaved={isSaved}
				nextTest={nextTest}
				reviewFilter={reviewFilter}
				onReviewFilterChange={setReviewFilter}
				onSaveResult={handleSaveResult}
				onRetry={reset}
			/>
		);
	}

	// VIEW 2: ACTIVE TEST QUESTION RUNNER
	return (
		<div className="w-full">
			{isMistakesMode && (
				<div className="w-full bg-[#F8FAFC] dark:bg-[#0B0F19] pt-4 px-4 sm:px-6 lg:px-8">
					<div className="w-full max-w-[1400px] mx-auto rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/80 dark:bg-rose-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
						<div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-rose-800 dark:text-rose-200">
							<AlertOctagon className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
							<span>
								Սխալների կրկնություն — ցուցադրվում է {questions.length} սխալ հարց (
								{totalTestQuestions}-ից)
							</span>
						</div>
						<Link
							to="/tests/$testId"
							params={{ testId: String(test.id) }}
							className="text-xs font-bold text-rose-700 dark:text-rose-300 underline underline-offset-2 hover:text-rose-900 dark:hover:text-rose-100"
						>
							Անցնել ամբողջական թեստին
						</Link>
					</div>
				</div>
			)}
			<TestRunnerActiveView
				questions={questions}
				current={current}
				setCurrent={setCurrent}
				answers={answers}
				answerChanges={answerChanges}
				left={left}
				mm={mm}
				ss={ss}
				onSelectAnswer={selectAnswer}
				onFinish={finishRun}
			/>
		</div>
	);
}
