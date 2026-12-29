import type { UserItem } from "./content";

export type ProfileResult = {
	id: number;
	testId: number;
	groupId: number | null;
	testTitle: string;
	testNumber?: number | null;
	groupTitle: string | null;
	score: number;
	correctCount: number;
	wrongCount: number;
	timeSpent: number | null;
	status: "passed" | "failed" | string;
	attempts?: number;
	wrongQuestionIds?: number[];
	createdAt: string;
};

export type ProfileCompletedTopic = {
	groupId: number;
	title: string;
	number?: number | null;
	text?: string | null;
	answeredCount: number;
	totalQuestions: number;
	isCompleted?: boolean;
};

export type ProfileFeedback = {
	id: number;
	rating: number | null;
	name: string | null;
	type: string | null;
	comment: string | null;
	date: string | null;
};

export type ProfileData = {
	user: UserItem;
	stats: {
		totalTests: number;
		passedTests: number;
		failedTests: number;
		avgScore: number;
		progressPercent: number;
		totalGroups: number;
		completedGroups: number;
	};
	results: ProfileResult[];
	wrongAnswers: ProfileResult[];
	completedTopics: ProfileCompletedTopic[];
	feedback: ProfileFeedback | null;
};

export type ProfileProgressGroup = {
	groupId: number;
	title: string;
	number: number | null;
	text?: string | null;
	answeredCount: number;
	totalQuestions: number;
	hasProgress: boolean;
	isCompleted?: boolean;
	updatedAt: string | null;
};

export type ProfileProgress = {
	progressPercent: number;
	completedGroups: number;
	totalGroups: number;
	groups: ProfileProgressGroup[];
};
