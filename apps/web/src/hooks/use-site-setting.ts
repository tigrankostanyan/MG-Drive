import { useQuery } from "@tanstack/react-query";
import { getSiteSetting, type SiteSettingItem } from "@/lib/api/site-setting";
import { getLogoImageUrl, mediaUrl, pickLogoImage } from "@/lib/media";
import { safeImageSrc } from "@/lib/safe-url";

const MINUTE_MS = 60_000;
const SITE_SETTING_STALE_TIME_MS = 5 * MINUTE_MS;
export const DEFAULT_SITE_LOGO = mediaUrl("/images/logo/logo.png");

/** Resolves the active site logo URL from backend settings, falling back to the default logo. */
export function resolveSiteLogoUrl(siteSetting: SiteSettingItem | null | undefined): string {
	return (
		safeImageSrc(siteSetting?.logo_url) ??
		safeImageSrc(getLogoImageUrl(pickLogoImage(siteSetting?.files))) ??
		DEFAULT_SITE_LOGO
	);
}

/** Shared site settings backed by React Query. */
export function useSiteSetting(
	initialSiteSetting?: SiteSettingItem | null,
): SiteSettingItem | null {
	const { data } = useQuery({
		queryKey: ["site-setting"],
		queryFn: async () => (await getSiteSetting()).data,
		staleTime: SITE_SETTING_STALE_TIME_MS,
		...(initialSiteSetting ? { initialData: initialSiteSetting } : {}),
	});
	return data ?? initialSiteSetting ?? null;
}
