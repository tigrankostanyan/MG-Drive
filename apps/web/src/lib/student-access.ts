import type { StudentGroupAccess } from "./api/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_ACCESS_DAYS = 30;

export type StudentAccessUser =
	| {
			role?: string | null;
			isPaid?: boolean | null;
			has_paid?: boolean | null;
			paymentExpiresAt?: string | null;
			studentGroup?: StudentGroupAccess | null;
	  }
	| null
	| undefined;

export type StudentAccessInfo = {
	/** True when the user can access groups and tests (admin or active PRO student). */
	hasAccess: boolean;
	/** True when a non-admin user has active PRO student access to groups and tests. */
	isPro: boolean;
	/** Remaining whole days of access (>= 1), or null. */
	remainingDays: number | null;
	/** ISO timestamp when the access expires, if scheduled. */
	expiresAt: string | null;
};

function parseTimestamp(value?: string | null): number | null {
	if (!value) return null;
	const ms = new Date(value).getTime();
	return Number.isNaN(ms) ? null : ms;
}

function computeRemainingDays(untilMs: number, now: number): number {
	return Math.max(1, Math.ceil((untilMs - now) / DAY_MS));
}

/** Evaluates PRO access and remaining days. */
export function getStudentAccessInfo(
	user: StudentAccessUser,
	now: number = Date.now(),
): StudentAccessInfo {
	if (!user) {
		return { hasAccess: false, isPro: false, remainingDays: null, expiresAt: null };
	}

	if (user.role === "admin") {
		return { hasAccess: true, isPro: false, remainingDays: null, expiresAt: null };
	}

	const group = user.studentGroup ?? null;
	const hasGroup = group !== null;
	const groupFromMs = parseTimestamp(group?.activeFrom);
	const groupUntilMs = parseTimestamp(group?.activeUntil);
	const groupInWindow =
		(groupFromMs === null || now >= groupFromMs) && (groupUntilMs === null || now < groupUntilMs);
	const groupAccessActive = Boolean(group?.grantStudentAccess) && groupInWindow;

	const payUntilMs = parseTimestamp(user.paymentExpiresAt);
	const isPaidFlag = Boolean(user.isPaid ?? user.has_paid);
	const isStudentRole = user.role === "student";

	const paidAccessActive = isPaidFlag && (payUntilMs === null || payUntilMs > now);
	const standaloneStudentActive =
		!hasGroup && isStudentRole && (payUntilMs === null || payUntilMs > now);

	const isPro = groupAccessActive || paidAccessActive || standaloneStudentActive;

	if (!isPro) {
		return { hasAccess: false, isPro: false, remainingDays: null, expiresAt: null };
	}

	// Pick effective expiry: group activeUntil, else user paymentExpiresAt.
	let effectiveUntilMs: number | null = null;
	let expiresAtIso: string | null = null;

	if (groupAccessActive && groupUntilMs !== null && groupUntilMs > now) {
		effectiveUntilMs = groupUntilMs;
		expiresAtIso = group?.activeUntil ?? null;
	} else if (payUntilMs !== null && payUntilMs > now) {
		effectiveUntilMs = payUntilMs;
		expiresAtIso = user.paymentExpiresAt ?? null;
	}

	const remainingDays =
		effectiveUntilMs !== null ? computeRemainingDays(effectiveUntilMs, now) : DEFAULT_ACCESS_DAYS;

	return {
		hasAccess: true,
		isPro: true,
		remainingDays,
		expiresAt: expiresAtIso,
	};
}
