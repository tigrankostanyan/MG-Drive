import { ClipboardList, Clock, HelpCircle } from "lucide-react";
import type { TestData } from "@/lib/api/types";
import { getTestTimeLimitMinutes, PASS_THRESHOLD_PERCENT } from "@/lib/quiz";
import { LearningCard, type LearningCardState } from "./LearningCard";

export interface TestCardProps {
	test: TestData;
	index?: number;
	state?: LearningCardState;
	isLocked?: boolean;
	progress?:
		| {
				current: number;
				total: number;
				remainingTime?: string;
		  }
		| undefined;
	result?:
		| {
				score: number;
				total: number;
				percentage?: number;
				passed?: boolean;
		  }
		| undefined;
	actionLabel?: string;
	lockedTitle?: string;
	onLockedClick?: () => void;
	className?: string;
}

export function TestCard({
	test,
	index,
	state = "available",
	isLocked = false,
	progress,
	result,
	actionLabel,
	lockedTitle = "Անհրաժեշտ է մուտք գործել",
	onLockedClick,
	className,
}: TestCardProps) {
	const displayTitle =
		test.title && test.title.trim() !== "Թեստ" ? test.title : `Թեստ № ${test.number}`;
	const questionCount = test.questionCount && test.questionCount > 0 ? test.questionCount : 20;
	const timeLimit = getTestTimeLimitMinutes(test);

	return (
		<LearningCard
			type="test"
			number={test.number}
			title={displayTitle}
			badgeText={`Թեստ ${test.number}`}
			icon={<ClipboardList className="size-5 stroke-[2.2]" />}
			description={`ՃՈ պաշտոնական քննական տոմս՝ ${questionCount} հարց, ${PASS_THRESHOLD_PERCENT}% անցողիկ շեմով։`}
			metadata={[
				{
					icon: <HelpCircle className="size-3.5" />,
					label: "հարց",
					value: String(questionCount),
				},
				{
					icon: <Clock className="size-3.5" />,
					label: "րոպե",
					value: String(timeLimit),
				},
			]}
			state={isLocked ? "locked" : state}
			progress={progress}
			result={result}
			isLocked={isLocked}
			action={{
				to: "/tests/$testId",
				params: { testId: String(test.id) },
				label: actionLabel,
				lockedTitle,
				onLockedClick,
			}}
			animationIndex={index}
			className={className}
		/>
	);
}
