import { useCallback, useEffect, useMemo, useState } from "react";
import type { ContactMessageItem, RegistrationItem } from "@/lib/api/types";

const SEEN_STORAGE_KEY = "mg_admin_seen_leads";
const DISMISSED_STORAGE_KEY = "mg_admin_dismissed_notifications";

export type AdminNotificationItem = {
	key: string;
	kind: "registration" | "contact";
	id: number;
	name: string;
	subtitle: string;
	createdAt: number;
};

function loadStringSet(storageKey: string): Set<string> {
	try {
		const raw = window.localStorage.getItem(storageKey);
		if (!raw) return new Set();
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return new Set();
		return new Set(parsed.filter((v): v is string => typeof v === "string"));
	} catch {
		return new Set();
	}
}

function saveStringSet(storageKey: string, values: Set<string>) {
	try {
		window.localStorage.setItem(storageKey, JSON.stringify([...values]));
	} catch {
		// Ignore storage quota / private mode errors.
	}
}

function toTimestamp(value?: string): number {
	if (!value) return 0;
	const ms = Date.parse(value);
	return Number.isFinite(ms) ? ms : 0;
}

export function useAdminNotifications(
	registrations: RegistrationItem[],
	contactMessages: ContactMessageItem[],
) {
	const [seenKeys, setSeenKeys] = useState<Set<string>>(() => new Set());
	const [dismissedKeys, setDismissedKeys] = useState<Set<string>>(() => new Set());
	const [hydrated, setHydrated] = useState(false);

	useEffect(() => {
		setSeenKeys(loadStringSet(SEEN_STORAGE_KEY));
		setDismissedKeys(loadStringSet(DISMISSED_STORAGE_KEY));
		setHydrated(true);
	}, []);

	const allItems = useMemo<AdminNotificationItem[]>(() => {
		const regItems: AdminNotificationItem[] = registrations.map((r) => ({
			key: `reg:${r.id}`,
			kind: "registration",
			id: r.id,
			name: r.name,
			subtitle: r.phone || r.email || "Հեռախոսահամար",
			createdAt: toTimestamp(r.createdAt),
		}));
		const msgItems: AdminNotificationItem[] = contactMessages.map((m) => ({
			key: `msg:${m.id}`,
			kind: "contact",
			id: m.id,
			name: [m.name, m.lastname].filter(Boolean).join(" "),
			subtitle: m.subject || m.message || m.phone || m.email,
			createdAt: toTimestamp(m.createdAt || m.date),
		}));
		return [...regItems, ...msgItems].sort((a, b) => b.createdAt - a.createdAt || b.id - a.id);
	}, [registrations, contactMessages]);

	const visibleItems = useMemo(
		() => allItems.filter((item) => !dismissedKeys.has(item.key)),
		[allItems, dismissedKeys],
	);

	// Before hydration completes, avoid flashing a stale red dot/badge.
	const unseenCount = useMemo(() => {
		if (!hydrated) return 0;
		return visibleItems.filter((item) => !seenKeys.has(item.key)).length;
	}, [hydrated, visibleItems, seenKeys]);

	const markAllSeen = useCallback(() => {
		if (allItems.length === 0) return;
		setSeenKeys((prev) => {
			let changed = false;
			const next = new Set(prev);
			for (const item of allItems) {
				if (!next.has(item.key)) {
					next.add(item.key);
					changed = true;
				}
			}
			if (!changed) return prev;
			saveStringSet(SEEN_STORAGE_KEY, next);
			return next;
		});
	}, [allItems]);

	const dismissOne = useCallback((key: string) => {
		setDismissedKeys((prev) => {
			const next = new Set(prev);
			next.add(key);
			saveStringSet(DISMISSED_STORAGE_KEY, next);
			return next;
		});
		setSeenKeys((prev) => {
			if (prev.has(key)) return prev;
			const next = new Set(prev);
			next.add(key);
			saveStringSet(SEEN_STORAGE_KEY, next);
			return next;
		});
	}, []);

	const dismissAll = useCallback(() => {
		setDismissedKeys((prev) => {
			const next = new Set(prev);
			for (const item of allItems) next.add(item.key);
			saveStringSet(DISMISSED_STORAGE_KEY, next);
			return next;
		});
		setSeenKeys((prev) => {
			const next = new Set(prev);
			for (const item of allItems) next.add(item.key);
			saveStringSet(SEEN_STORAGE_KEY, next);
			return next;
		});
	}, [allItems]);

	return {
		items: visibleItems,
		unseenCount,
		totalCount: allItems.length,
		markAllSeen,
		dismissOne,
		dismissAll,
	};
}

export type AdminNotificationsState = ReturnType<typeof useAdminNotifications>;
