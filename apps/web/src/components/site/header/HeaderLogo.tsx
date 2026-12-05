import { Link } from "@tanstack/react-router";
import { resolveSiteLogoUrl, useSiteSetting } from "@/hooks/use-site-setting";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import type { ContactItem } from "@/lib/api/types";

export function HeaderLogo({
	contact,
	initialSiteSetting = null,
}: {
	contact: ContactItem | null;
	initialSiteSetting?: SiteSettingItem | null;
}) {
	const siteSetting = useSiteSetting(initialSiteSetting);
	const logoUrl = resolveSiteLogoUrl(siteSetting);

	return (
		<Link
			to="/"
			className="flex items-center shrink-0 group rounded-lg outline-none border-0"
			aria-label={contact?.companyName || "MG Drive"}
		>
			<img
				src={logoUrl}
				alt={contact?.companyName || "MG Drive"}
				width={140}
				height={44}
				decoding="async"
				className="h-8 sm:h-10 md:h-11 w-auto max-w-[120px] min-[360px]:max-w-[150px] sm:max-w-[180px] object-contain group-hover:scale-105 transition-transform"
			/>
		</Link>
	);
}
