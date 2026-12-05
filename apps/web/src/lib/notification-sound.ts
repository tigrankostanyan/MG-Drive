const STORAGE_KEY = "notification_sound_enabled";

/** Whether the user has notification sounds enabled (default: on). */
export function isNotificationSoundEnabled(): boolean {
	if (typeof window === "undefined") return true;
	try {
		return window.localStorage.getItem(STORAGE_KEY) !== "0";
	} catch {
		return true;
	}
}

export function setNotificationSoundEnabled(enabled: boolean): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
	} catch {
		// Storage unavailable (private mode) — keep the in-memory experience silent-safe.
	}
}

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
	if (typeof window === "undefined") return null;
	const Ctor =
		window.AudioContext ??
		(window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
	if (!Ctor) return null;
	if (!audioContext) {
		try {
			audioContext = new Ctor();
		} catch {
			return null;
		}
	}
	if (audioContext.state === "suspended") {
		void audioContext.resume();
	}
	return audioContext;
}

/** Plays a short synthesized two-tone chime. Safe to call even when muted. */
export function playNotificationSound(): void {
	if (!isNotificationSoundEnabled()) return;
	playChime();
}

/** Plays chime unconditionally for settings preview. */
export function playNotificationSoundPreview(): void {
	playChime();
}

function playChime(): void {
	const ctx = getAudioContext();
	if (!ctx) return;

	const now = ctx.currentTime;
	const notes = [
		{ frequency: 880, start: 0, duration: 0.12 },
		{ frequency: 1174.66, start: 0.09, duration: 0.16 },
	];

	const master = ctx.createGain();
	master.gain.setValueAtTime(0.0001, now);
	master.gain.exponentialRampToValueAtTime(0.22, now + 0.015);
	master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
	master.connect(ctx.destination);

	for (const note of notes) {
		const oscillator = ctx.createOscillator();
		oscillator.type = "sine";
		oscillator.frequency.setValueAtTime(note.frequency, now + note.start);
		oscillator.connect(master);
		oscillator.start(now + note.start);
		oscillator.stop(now + note.start + note.duration);
	}
}
