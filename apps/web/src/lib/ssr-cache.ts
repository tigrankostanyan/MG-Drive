type Entry<T> = { value: T; expiresAt: number };

const store = new Map<string, Entry<unknown>>();
const MAX_ENTRIES = 50;

const isServer = typeof window === "undefined";

// Only for public, user-independent data; avoid sharing in-flight I/O promises across requests.
export async function cachedPublic<T>(
	key: string,
	loader: () => Promise<T>,
	ttlMs = 30_000,
): Promise<T> {
	if (!isServer) return loader();
	const now = Date.now();
	const hit = store.get(key) as Entry<T> | undefined;
	if (hit && hit.expiresAt > now) return hit.value;
	try {
		const value = await loader();
		if (store.has(key)) {
			store.delete(key);
		} else if (store.size >= MAX_ENTRIES) {
			const oldest = store.keys().next().value;
			if (oldest !== undefined) store.delete(oldest);
		}
		store.set(key, { value, expiresAt: Date.now() + ttlMs });
		return value;
	} catch (error) {
		if (hit) return hit.value;
		throw error;
	}
}
