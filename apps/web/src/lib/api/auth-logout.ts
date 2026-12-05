import { clearSessionUser } from "../auth-session";
import { request } from "./client";

async function clearStaticCaches(): Promise<void> {
	if (typeof caches === "undefined") return;
	try {
		const keys = await caches.keys();
		await Promise.all(keys.filter((k) => k.startsWith("mg-static-")).map((k) => caches.delete(k)));
	} catch {
		// Cache storage may be unavailable in restricted contexts.
	}
}

export async function logout(): Promise<void> {
	try {
		await request<unknown>("/user/logout", {
			method: "POST",
			body: JSON.stringify({}),
		});
	} finally {
		clearSessionUser();
		await clearStaticCaches();
	}
}
