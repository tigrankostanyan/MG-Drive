import { useQuery } from "@tanstack/react-query";
import { fetchGalleries } from "@/lib/api/gallery";
import type { GalleryItem } from "@/lib/api/types";

const MINUTE_MS = 60_000;
const GALLERIES_STALE_TIME_MS = 5 * MINUTE_MS;

/** Public gallery items backed by React Query. */
export function useGalleries(): GalleryItem[] {
	const { data } = useQuery({
		queryKey: ["galleries"],
		queryFn: async () => (await fetchGalleries()).data,
		staleTime: GALLERIES_STALE_TIME_MS,
	});
	return data ?? [];
}
