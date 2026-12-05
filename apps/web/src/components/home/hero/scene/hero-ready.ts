/** Tiny store that tells the page loader when the hero scene is ready to show. */
let ready = false;
const listeners = new Set<() => void>();

export function markHeroReady(): void {
	if (ready) return;
	ready = true;
	for (const l of listeners) l();
}

export function isHeroReady(): boolean {
	return ready;
}

export function subscribeHeroReady(cb: () => void): () => void {
	listeners.add(cb);
	return () => listeners.delete(cb);
}
