import { ArrowUpRight, MapPin } from "lucide-react";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import type { ContactItem } from "@/lib/api/types";
import { getGoogleMapsUrl } from "@/lib/contact-actions";
import { safeMapEmbedUrl } from "@/lib/safe-url";
import { DEFAULT_ADDRESS, DEFAULT_MAP_IFRAME } from "./data";

export function ContactMap({ contact }: { contact: ContactItem | null }) {
	// Admin-editable value: only a Google Maps embed URL is ever framed.
	const mapSrc = safeMapEmbedUrl(contact?.map_iframe) ?? DEFAULT_MAP_IFRAME;
	const addressDisplay = contact?.address || DEFAULT_ADDRESS;
	const mapsUrl = getGoogleMapsUrl(addressDisplay);

	return (
		<section className="container relative z-10 pt-14 sm:pt-20 pb-16 sm:pb-24">
			<RevealOnScroll distance={40}>
				<div className="text-center max-w-2xl mx-auto mb-9 sm:mb-12">
					<span className="inline-flex items-center gap-2 rounded-full bg-[#f5f8ff] px-4 py-1.5 text-xs font-bold text-slate-700 border border-blue-100/90 shadow-xs mb-4">
						<MapPin className="size-3.5 text-primary" />
						<span>Մեր գտնվելու վայրը</span>
					</span>
					<h2 className="font-display text-2xl sm:text-3xl lg:text-[40px] font-black text-slate-950 tracking-tight leading-[1.16]">
						Այցելեք մեր ավտոդպրոց՝ տեղում խորհրդատվության և գրանցման համար
					</h2>
				</div>

				<div className="relative w-full h-[350px] sm:h-[430px] lg:h-[470px] rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.16)] bg-slate-100 group">
					<iframe
						key={mapSrc}
						src={mapSrc}
						width="100%"
						height="100%"
						style={{ border: 0 }}
						allowFullScreen
						loading="lazy"
						referrerPolicy="no-referrer-when-downgrade"
						sandbox="allow-scripts allow-same-origin allow-popups"
						title="MG Drive վարման դպրոցի գտնվելու վայրը քարտեզի վրա"
						className="w-full h-full transition-opacity duration-300 opacity-95 group-hover:opacity-100"
						suppressHydrationWarning
					/>

					<div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:bottom-6 sm:left-6 z-10 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-2.5 sm:p-4 shadow-lg flex items-center justify-between gap-2 sm:gap-4">
						<div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
							<div className="size-9 sm:size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
								<MapPin className="size-4.5 sm:size-5" />
							</div>
							<div className="min-w-0">
								<p className="text-[11px] font-bold uppercase tracking-wider text-primary">
									Մեր հասցեն
								</p>
								<p
									className="text-sm font-bold text-slate-900 mt-0.5 truncate"
									suppressHydrationWarning
								>
									{addressDisplay}
								</p>
							</div>
						</div>
						{mapsUrl && (
							<a
								href={mapsUrl}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors shrink-0"
							>
								<span>Քարտեզ</span>
								<ArrowUpRight className="size-3.5" />
							</a>
						)}
					</div>
				</div>
			</RevealOnScroll>
		</section>
	);
}
