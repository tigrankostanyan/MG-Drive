import { useSyncExternalStore } from "react";
import type { UserItem } from "@/lib/api/types";
import { getMemoryUser, isUserReady, subscribeUser } from "@/lib/api/user-store";

const getServerUser = (): UserItem | null => null;
const getServerReady = (): boolean => false;

/** Reactive client session. */
export function useSession(): { user: UserItem | null; ready: boolean } {
	const user = useSyncExternalStore(subscribeUser, getMemoryUser, getServerUser);
	const ready = useSyncExternalStore(subscribeUser, isUserReady, getServerReady);
	return { user, ready };
}
