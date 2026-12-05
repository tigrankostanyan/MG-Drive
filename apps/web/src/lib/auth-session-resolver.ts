import { createIsomorphicFn } from "@tanstack/react-start";
import { fetchMe } from "./api/auth";
import { parseJson, sessionResponseSchema } from "./api/schemas";
import { resolveTrustedApiBase } from "./api/ssr-context";
import type { UserItem } from "./api/types";
import { getMemoryUser } from "./api/user-store";
import type { AuthUser, AuthUserInput, SessionResult, UserRole } from "./auth-types";

const HTTP_UNAUTHORIZED = 401;
const HTTP_FORBIDDEN = 403;
const SSR_AUTH_TIMEOUT_MS = 4_000;

const USER_ROLES: readonly string[] = ["user", "admin", "student"];

const SESSION_COOKIE_RE = /(?:^|;\s*)session_token=/;

export function normalizeUser(user: AuthUserInput | null | undefined): AuthUser | null {
	if (!user || typeof user.id !== "number") return null;
	const role =
		typeof user.role === "string" && USER_ROLES.includes(user.role)
			? (user.role as UserRole)
			: "user";
	return {
		id: user.id,
		name: user.name ?? "",
		email: user.email ?? "",
		role,
		...(user.phone ? { phone: user.phone } : {}),
		...(typeof user.isPaid === "boolean" ? { isPaid: user.isPaid } : {}),
		...(user.paymentExpiresAt !== undefined ? { paymentExpiresAt: user.paymentExpiresAt } : {}),
		...(user.studentGroup ? { studentGroup: user.studentGroup } : {}),
		...(user.avatar ? { avatar: user.avatar } : {}),
		...(user.files ? { files: user.files } : {}),
	};
}

export function getKnownUser(): AuthUser | null {
	if (typeof window === "undefined") return null;
	return normalizeUser(getMemoryUser());
}

export function clientContextHeaders(inbound: Headers): Record<string, string> {
	const headers: Record<string, string> = {};
	const userAgent = inbound.get("user-agent");
	if (userAgent) headers["user-agent"] = userAgent;
	const forwardedFor = inbound.get("x-forwarded-for");
	if (forwardedFor) headers["x-forwarded-for"] = forwardedFor;
	const realIp = inbound.get("x-real-ip");
	if (realIp) headers["x-real-ip"] = realIp;
	return headers;
}

const serverSessionByRequest = new WeakMap<Request, Promise<SessionResult>>();

async function resolveServerSession(request: Request): Promise<SessionResult> {
	try {
		const inbound = request.headers;
		const cookie = inbound.get("cookie") ?? "";
		if (!cookie) return { status: "none" };
		const apiBase = resolveTrustedApiBase();
		if (!apiBase) return { status: "none" };
		const hasSessionCookie = SESSION_COOKIE_RE.test(cookie);
		const forwarded = clientContextHeaders(inbound);
		const res = await fetch(`${apiBase}/api/v1/user/me`, {
			headers: { cookie, accept: "application/json", ...forwarded },
			signal: AbortSignal.timeout(SSR_AUTH_TIMEOUT_MS),
		});
		if (!res.ok) {
			const rejected = res.status === HTTP_UNAUTHORIZED || res.status === HTTP_FORBIDDEN;
			return rejected && hasSessionCookie ? { status: "expired" } : { status: "none" };
		}
		const json = await parseJson<{ user?: UserItem | null }>(res, sessionResponseSchema);
		const user = normalizeUser(json.user);
		if (user) return { status: "ok", user };
		return hasSessionCookie ? { status: "expired" } : { status: "none" };
	} catch {
		return { status: "none" };
	}
}

export const verifySession = createIsomorphicFn()
	.server(async (_fresh = false): Promise<SessionResult> => {
		const { getRequest } = await import("@tanstack/react-start/server");
		const request = getRequest();
		const existing = serverSessionByRequest.get(request);
		if (existing) return existing;
		const pending = resolveServerSession(request);
		serverSessionByRequest.set(request, pending);
		return pending;
	})
	.client(async (fresh = false): Promise<SessionResult> => {
		if (!fresh) {
			const known = getKnownUser();
			if (known) return { status: "ok", user: known };
		}
		try {
			const { data } = await fetchMe();
			const user = normalizeUser(data);
			if (user) return { status: "ok", user };
		} catch {
			// Fall through — an unreachable API is not proof of a live session.
		}
		return { status: "none" };
	});

export async function getSession(): Promise<SessionResult> {
	return verifySession();
}

export async function getSessionUser(): Promise<AuthUser | null> {
	const session = await getSession();
	return session.status === "ok" ? session.user : null;
}
