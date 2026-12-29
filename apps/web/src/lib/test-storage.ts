export type TestRunMode = "full" | "mistakes";

export interface PersistedTestRun {
	testId: number;
	mode: TestRunMode;
	current: number;
	answers: Record<number, number>;
	answerChanges: Record<number, number>;
	hasStarted: boolean;
	deadlineAt: number | null;
	secondsLeft: number;
	updatedAt: number;
}

const TEST_RUN_PREFIX = "mg-drive:test-run:";
const WRONG_QUESTIONS_PREFIX = "mg-drive:test-wrong:";
const MAX_RUN_AGE_MS = 4 * 60 * 60 * 1000;

function runStorageKey(testId: number, mode: TestRunMode): string {
	return `${TEST_RUN_PREFIX}${testId}:${mode}`;
}

function wrongStorageKey(testId: number): string {
	return `${WRONG_QUESTIONS_PREFIX}${testId}`;
}

export function loadTestRunState(
	testId: number,
	mode: TestRunMode,
	validQuestionIds: Set<number>,
	totalSeconds: number,
): PersistedTestRun | null {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.sessionStorage.getItem(runStorageKey(testId, mode));
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Partial<PersistedTestRun>;
		if (parsed.testId !== testId || parsed.mode !== mode) return null;
		if (typeof parsed.updatedAt === "number" && Date.now() - parsed.updatedAt > MAX_RUN_AGE_MS) {
			window.sessionStorage.removeItem(runStorageKey(testId, mode));
			return null;
		}

		const answers: Record<number, number> = {};
		if (parsed.answers && typeof parsed.answers === "object") {
			for (const [k, v] of Object.entries(parsed.answers)) {
				const qId = Number(k);
				if (validQuestionIds.has(qId) && typeof v === "number" && Number.isInteger(v) && v >= 0) {
					answers[qId] = v;
				}
			}
		}

		const answerChanges: Record<number, number> = {};
		if (parsed.answerChanges && typeof parsed.answerChanges === "object") {
			for (const [k, v] of Object.entries(parsed.answerChanges)) {
				const qId = Number(k);
				if (validQuestionIds.has(qId) && typeof v === "number" && Number.isInteger(v) && v >= 0) {
					answerChanges[qId] = v;
				}
			}
		}

		const hasStarted = Boolean(parsed.hasStarted) || Object.keys(answers).length > 0;
		const deadlineAt =
			typeof parsed.deadlineAt === "number" && Number.isFinite(parsed.deadlineAt)
				? parsed.deadlineAt
				: null;

		let secondsLeft =
			typeof parsed.secondsLeft === "number" && Number.isFinite(parsed.secondsLeft)
				? Math.min(totalSeconds, Math.max(0, Math.floor(parsed.secondsLeft)))
				: totalSeconds;

		if (hasStarted && deadlineAt !== null) {
			secondsLeft = Math.min(
				totalSeconds,
				Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000)),
			);
		}

		const maxIndex = Math.max(0, validQuestionIds.size - 1);
		const current =
			typeof parsed.current === "number" && Number.isInteger(parsed.current)
				? Math.min(maxIndex, Math.max(0, parsed.current))
				: 0;

		return {
			testId,
			mode,
			current,
			answers,
			answerChanges,
			hasStarted,
			deadlineAt,
			secondsLeft,
			updatedAt: Date.now(),
		};
	} catch {
		return null;
	}
}

export function saveTestRunState(state: PersistedTestRun): void {
	if (typeof window === "undefined") return;
	try {
		window.sessionStorage.setItem(runStorageKey(state.testId, state.mode), JSON.stringify(state));
	} catch {
		// Ignore storage quota or private-mode errors.
	}
}

export function clearTestRunState(testId: number, mode: TestRunMode): void {
	if (typeof window === "undefined") return;
	try {
		window.sessionStorage.removeItem(runStorageKey(testId, mode));
	} catch {
		// Ignore storage errors.
	}
}

export function loadWrongQuestionIds(testId: number): number[] {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(wrongStorageKey(testId));
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
	} catch {
		return [];
	}
}

export function saveWrongQuestionIds(testId: number, ids: number[]): void {
	if (typeof window === "undefined") return;
	try {
		const unique = Array.from(new Set(ids.filter((id) => Number.isInteger(id) && id > 0)));
		if (unique.length === 0) {
			window.localStorage.removeItem(wrongStorageKey(testId));
		} else {
			window.localStorage.setItem(wrongStorageKey(testId), JSON.stringify(unique));
		}
	} catch {
		// Ignore storage errors.
	}
}

export function parseWrongIdsParam(raw: string | undefined): number[] {
	if (!raw) return [];
	return Array.from(
		new Set(
			raw
				.split(",")
				.map((part) => Number.parseInt(part.trim(), 10))
				.filter((id) => Number.isInteger(id) && id > 0),
		),
	);
}
