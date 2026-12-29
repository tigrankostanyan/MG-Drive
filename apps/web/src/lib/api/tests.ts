import { PAGE_LIMIT_MAX, pageQuery } from "./query";
import { request } from "./request";
import { testsResponseSchema } from "./resource-schemas";
import { answerCheckResponseSchema, testDataSchema, testResponseSchema } from "./schemas";
import type { AnswerCheckResult, QuestionData, TestData } from "./types";

const TESTS_MAX_PAGES = 20;

export async function fetchTests(page = 1, limit = PAGE_LIMIT_MAX): Promise<{ data: TestData[] }> {
	const res = await request<{ tests: TestData[] }>(
		`/tests${pageQuery(page, limit)}`,
		undefined,
		testsResponseSchema(testDataSchema),
	);
	return { data: res.tests ?? [] };
}

export async function fetchAllTests(): Promise<{ data: TestData[] }> {
	const data: TestData[] = [];
	for (let page = 1; page <= TESTS_MAX_PAGES; page += 1) {
		const res = await fetchTests(page, PAGE_LIMIT_MAX);
		data.push(...res.data);
		if (res.data.length < PAGE_LIMIT_MAX) break;
	}
	return { data };
}

export async function fetchTest(
	id: number | string,
): Promise<{ data: TestData & { questions?: QuestionData[] } }> {
	const res = await request<{
		status?: string;
		test: TestData & { questions?: QuestionData[] };
	}>(`/tests/${id}`, undefined, testResponseSchema);
	return { data: res.test };
}

export async function checkTestAnswers(
	testId: number | string,
	answers: Record<number, number>,
	timeSpent?: number,
): Promise<AnswerCheckResult[]> {
	const res = await request<{ status?: string; results: AnswerCheckResult[] }>(
		`/tests/${testId}/check`,
		{
			method: "POST",
			body: JSON.stringify({
				answers,
				...(typeof timeSpent === "number" && Number.isFinite(timeSpent)
					? { time_spent: Math.max(0, Math.round(timeSpent)) }
					: {}),
			}),
		},
		answerCheckResponseSchema,
	);
	return res.results ?? [];
}

export async function submitTestResult(payload: {
	testId?: number;
	answers?: Record<number, number>;
	groupId?: number;
	score: number;
	correct_count: number;
	wrong_count: number;
	time_spent: number;
	status: string;
}) {
	return request<{
		status: string;
		saved?: boolean;
		result?: unknown;
		message?: string;
	}>("/tests/submit", {
		method: "POST",
		body: JSON.stringify(payload),
	});
}

export async function createTest(body: { title: string }): Promise<{ data: TestData }> {
	const res = await request<{ status?: string; test: TestData }>("/tests", {
		method: "POST",
		body: JSON.stringify(body),
	});
	return { data: res.test };
}

export async function updateTest(
	id: number | string,
	body: { title?: string },
): Promise<{ data: TestData }> {
	const res = await request<{ status?: string; test: TestData }>(`/tests/${id}`, {
		method: "PATCH",
		body: JSON.stringify(body),
	});
	return { data: res.test };
}

export async function deleteTest(id: number | string) {
	return request<unknown>(`/tests/${id}`, { method: "DELETE" });
}
