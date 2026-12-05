import { useQuery } from "@tanstack/react-query";
import { fetchContactInfo } from "@/lib/api/contact";
import type { ContactItem } from "@/lib/api/types";

const MINUTE_MS = 60_000;
const CONTACT_STALE_TIME_MINUTES = 5;
const CONTACT_STALE_TIME_MS = CONTACT_STALE_TIME_MINUTES * MINUTE_MS;

/** Shared contact info backed by React Query. */
export function useContactInfo(initialContact?: ContactItem | null): ContactItem | null {
	const { data } = useQuery({
		queryKey: ["contact-info"],
		queryFn: async () => (await fetchContactInfo()).data,
		staleTime: CONTACT_STALE_TIME_MS,
		...(initialContact ? { initialData: initialContact } : {}),
	});
	return data ?? initialContact ?? null;
}
