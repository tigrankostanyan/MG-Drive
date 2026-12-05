import { Link } from "@tanstack/react-router";
import { Facebook, Instagram } from "lucide-react";
import { resolveSiteLogoUrl, useSiteSetting } from "@/hooks/use-site-setting";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import type { ContactItem } from "@/lib/api/types";
import { safeHref } from "@/lib/safe-url";

export function FooterBrand({
	contact,
	initialSiteSetting = null,
}: {
	contact: ContactItem | null;
	initialSiteSetting?: SiteSettingItem | null;
}) {
	const siteSetting = useSiteSetting(initialSiteSetting);
	const logoUrl = resolveSiteLogoUrl(siteSetting);
	const facebook = safeHref(contact?.facebook);
	const instagram = safeHref(contact?.instagram);
	const socials = [
		facebook && { href: facebook, label: "Facebook", Icon: Facebook },
		instagram && { href: instagram, label: "Instagram", Icon: Instagram },
	].filter((item): item is { href: string; label: string; Icon: typeof Facebook } => Boolean(item));

	return (
		<div className="flex flex-col">
			<Link to="/" className="flex items-center gap-3 mb-3.5 group">
				<img
					src={logoUrl}
					alt="MG Drive"
					width={160}
					height={52}
					loading="lazy"
					decoding="async"
					className="h-11 sm:h-13 w-auto max-w-[200px] object-contain group-hover:scale-105 transition-transform"
				/>
			</Link>
			<p className="text-sm leading-relaxed text-slate-400 mb-4">
				ՀՀ ՃՈ կողմից հաստատված վարման դպրոց՝ պրոֆեսիոնալ վարման դասընթացներ, տեսական ու գործնական
				պարապմունքներ Երևանում և ամբողջ Հայաստանում։
			</p>

			{socials.length > 0 && (
				<div className="flex items-center gap-2.5">
					{socials.map(({ href, label, Icon }) => (
						<a
							key={label}
							href={href}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={label}
							className="flex size-9 place-items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:bg-primary hover:border-primary hover:text-white transition-all duration-200 hover:-translate-y-0.5 shadow-xs"
						>
							<Icon className="size-4" />
						</a>
					))}
				</div>
			)}
		</div>
	);
}
