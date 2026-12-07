import { Facebook, Instagram } from "lucide-react";
import type { ContactItem } from "@/lib/api/types";
import { safeHref } from "@/lib/safe-url";

export function ContactSocial({ contact }: { contact: ContactItem | null }) {
	// Admin-editable links: reject non-http(s) protocols before rendering.
	const facebook = safeHref(contact?.facebook);
	const instagram = safeHref(contact?.instagram);
	if (!facebook && !instagram) return null;
	return (
		<div className="mt-6 pt-5 border-t border-slate-100">
			<p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
				Սոցիալական ցանցեր
			</p>
			<div className="flex flex-wrap items-center gap-2.5">
				{facebook && (
					<a
						href={facebook}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Facebook"
						className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs font-bold text-slate-700 transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
					>
						<Facebook className="size-4" />
						<span>Facebook</span>
					</a>
				)}
				{instagram && (
					<a
						href={instagram}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Instagram"
						className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs font-bold text-slate-700 transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
					>
						<Instagram className="size-4" />
						<span>Instagram</span>
					</a>
				)}
			</div>
		</div>
	);
}
