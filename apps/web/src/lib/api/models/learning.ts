export type StudentRecord = {
	id: number;
	name: string;
	email: string;
	phone?: string;
	groupId?: number;
};

export type StudentGroupAccess = {
	grantStudentAccess?: boolean;
	activeFrom?: string | null;
	activeUntil?: string | null;
};

export type StudentGroupData = StudentGroupAccess & {
	id: number;
	title: string;
	grantStudentAccess: boolean;
	sortControl?: number;
	date?: string;
	studentCount?: number;
};

export type GroupData = {
	id: number;
	title: string;
	number: number;
	sortControl: number;
	text: string | null;
	slug: string;
	date?: string;
	questions?: QuestionData[];
	questionCount?: number;
};

export type GroupItem = GroupData & {
	questions?: { question: string }[];
};

export type TestData = {
	id: number;
	title: string;
	number: number;
	slug: string;
	type?: string;
	questionCount?: number;
	timeLimit?: number;
};

export type FileItem = {
	id?: number;
	name: string;
	ext: string;
	name_used?: string;
};

export type FileData = {
	id: number;
	name: string;
	ext: string;
	name_used?: string;
	sizes?: { large?: string; small?: string };
};

export type QuestionOption = string | { hy?: string; text?: string };
export type QuestionOptions = string | QuestionOption[] | null;

export type QuestionData = {
	id: number;
	row_id: number;
	table_name: string;
	question: string;
	correctAnswerIndex?: number;
	number: number;
	options: QuestionOptions;
	explanation?: string;
	date?: string;
	createdAt?: string;
	updatedAt?: string;
	files?: FileData[];
	owner?: { type: string; data: { number?: number } };
	imageUrl?: string | null;
};

export type AnswerCheckResult = {
	id: number;
	found: boolean;
	correct?: boolean;
	correctAnswerIndex?: number;
	explanation?: string;
};

export type Paginated<T> = {
	data: T[];
	meta: { page: number; limit: number; totalPages: number; totalCount: number };
};
