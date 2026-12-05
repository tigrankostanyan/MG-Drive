import type { UserItem } from "./types";

// Client-only session singleton (never mutated during SSR).
let memoryUser: UserItem | null = null;
// True once client store is hydrated from SSR or `/user/me`.
let ready = false;
const listeners = new Set<() => void>();

function emit() {
	for (const listener of listeners) listener();
}

export function getMemoryUser(): UserItem | null {
	return memoryUser;
}

export function isUserReady(): boolean {
	return ready;
}

/** Subscribe to user changes; backs the `useSession` hook. */
export function subscribeUser(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function setMemoryUser(user: UserItem | null) {
	if (typeof window === "undefined") return;
	memoryUser = user;
	emit();
}

/** Mark the client session as resolved, so SSR placeholders can be dropped. */
export function markUserReady() {
	if (typeof window === "undefined" || ready) return;
	ready = true;
	emit();
}
