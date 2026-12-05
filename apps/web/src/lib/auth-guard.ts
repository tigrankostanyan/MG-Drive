import { redirect } from "@tanstack/react-router";
import { clearSessionUser } from "./auth-session";
import { getKnownUser, getSessionUser, verifySession } from "./auth-session-resolver";
import type { UserRole } from "./auth-types";
import { getStudentAccessInfo } from "./student-access";

export {
	clientContextHeaders,
	getSession,
	normalizeUser,
} from "./auth-session-resolver";
export type {
	AuthUser,
	AuthUserInput,
	SessionResult,
	UserRole,
} from "./auth-types";
export { getKnownUser, getSessionUser };

interface AuthGuardOptions {
	requireRole?: UserRole[];
}

function denyUnauthorized(): never {
	clearSessionUser();
	throw redirect({ to: "/" });
}

function denyForbidden(): never {
	throw redirect({ to: "/" });
}

/** Keep already-authenticated users out of login-only routes (e.g. /auth). */
export async function redirectIfAuthenticated() {
	if (getKnownUser()) throw redirect({ to: "/" });
	if (await getSessionUser()) throw redirect({ to: "/" });
}

export async function requireAuth(opts?: AuthGuardOptions) {
	const requireFresh = Boolean(opts?.requireRole && typeof window !== "undefined");
	const session = await verifySession(requireFresh);
	if (session.status === "expired") {
		throw redirect({ to: "/" });
	}
	if (session.status === "none") denyUnauthorized();
	const user = session.user;
	if (opts?.requireRole && !opts.requireRole.includes(user.role)) {
		denyForbidden();
	}
}

/** Role set allowed to access groups and tests. */
export const ACCESSIBLE_ROLES = ["student", "admin"] as const;

/** Guard: must be authenticated and have active access to groups and tests. */
export async function requireAccessibleRole(redirectTo: "/" | "/groups" | "/tests" = "/") {
	const session = await verifySession();
	if (session.status === "expired") {
		throw redirect({ to: redirectTo });
	}
	if (session.status === "none") {
		clearSessionUser();
		throw redirect({ to: redirectTo });
	}
	if (!getStudentAccessInfo(session.user).hasAccess) {
		throw redirect({ to: redirectTo });
	}
}
