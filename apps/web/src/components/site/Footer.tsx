import { useContactInfo } from "@/hooks/use-contact-info";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import { QUICK_LINKS, RESOURCES } from "./footer/data";
import { FooterBottom } from "./footer/FooterBottom";
import { FooterBrand } from "./footer/FooterBrand";
import { FooterContact } from "./footer/FooterContact";
import { FooterCta } from "./footer/FooterCta";
import { FooterLinksColumn } from "./footer/FooterLinksColumn";

export function Footer({
	showCta = true,
	initialSiteSetting = null,
}: {
	showCta?: boolean;
	initialSiteSetting?: SiteSettingItem | null;
} = {}) {
	const contact = useContactInfo();

	return (
		<footer className="w-full flex flex-col">
			{showCta && <FooterCta />}

			<div className="bg-slate-950 text-slate-300 py-10 sm:py-12 2xl:py-14 border-t border-white/10">
				<div className="container relative z-10">
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 2xl:gap-16">
						<FooterBrand contact={contact} initialSiteSetting={initialSiteSetting} />

						<FooterLinksColumn title="Արագ հղումներ" links={QUICK_LINKS} />

						<FooterLinksColumn title="Ռեսուրսներ" links={RESOURCES} />

						<FooterContact contact={contact} />
					</div>
				</div>
			</div>

			<FooterBottom />
		</footer>
	);
}
