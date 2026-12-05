import { setSessionUser } from "../auth-session";
import { request } from "./client";
import { sessionResponseSchema, updateMeResponseSchema } from "./schemas";
import type { UserItem } from "./types";

export async function fetchMe(): Promise<{ data: UserItem | null }> {
	try {
		const res = await request<{ status: string; user?: UserItem }>(
			"/user/me",
			undefined,
			sessionResponseSchema,
		);
		if (res.user) {
			setSessionUser(res.user);
			return { data: res.user };
		}
		return { data: null };
	} catch {
		return { data: null };
	}
}

export async function updateMe(body: Partial<UserItem>): Promise<{ data: UserItem }> {
	const res = await request<{ user: UserItem }>(
		"/user/updateme",
		{
			method: "PATCH",
			body: JSON.stringify(body),
		},
		updateMeResponseSchema,
	);
	setSessionUser(res.user);
	return { data: res.user };
}
