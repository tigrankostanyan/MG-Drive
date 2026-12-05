import { Check, Copy, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ContactItem } from "@/lib/api/types";
import { copyToClipboard, getGoogleMapsUrl } from "@/lib/contact-actions";
import { safeMailtoHref } from "@/lib/safe-url";

export function FooterContact({ contact }: { contact: ContactItem | null }) {
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	const handleCopyPhone = async () => {
		if (!contact?.phone) return;
		const ok = await copyToClipboard(contact.phone);
		if (ok) {
			setCopied(true);
			if (timerRef.current) clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => setCopied(false), 2000);
		}
	};

	const mapsUrl = getGoogleMapsUrl(contact?.address);

	return (
		<div>
			<h3 className="text-white text-xs font-bold uppercase tracking-wider mb-5">Կապ մեզ հետ</h3>
			<ul className="flex flex-col gap-4">
				<li className="flex items-start gap-3.5 group">
					{copied ? (
						<Check className="mt-0.5 size-4.5 shrink-0 text-emerald-400" />
					) : (
						<Phone className="mt-0.5 size-4.5 shrink-0 text-primary" />
					)}
					{contact?.phone ? (
						<button
							type="button"
							onClick={handleCopyPhone}
							title={copied ? "Պատճենվեց" : "Սեղմեք՝ համարը պատճենելու համար"}
							className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors cursor-pointer text-left"
							suppressHydrationWarning
						>
							<span className="tabular-nums">{copied ? "Պատճենվեց" : contact.phone}</span>
							{!copied && (
								<Copy className="size-3.5 opacity-0 group-hover:opacity-70 transition-opacity shrink-0" />
							)}
						</button>
					) : (
						<span className="text-sm text-slate-300" suppressHydrationWarning>
							Տեղեկություն չկա
						</span>
					)}
				</li>
				<li className="flex items-start gap-3.5 group">
					<Mail className="mt-0.5 size-4.5 shrink-0 text-primary" />
					{(() => {
						const mailHref = safeMailtoHref(contact?.email);
						return mailHref && contact?.email ? (
							<a
								href={mailHref}
								title="Գրել նամակ"
								className="text-sm text-slate-300 hover:text-white hover:underline underline-offset-4 transition-colors break-all"
								suppressHydrationWarning
							>
								{contact.email}
							</a>
						) : (
							<span className="text-sm text-slate-300" suppressHydrationWarning>
								{contact?.email || "Տեղեկություն չկա"}
							</span>
						);
					})()}
				</li>
				{contact?.address && (
					<li className="flex items-start gap-3.5 group">
						<MapPin className="mt-0.5 size-4.5 shrink-0 text-primary" />
						{mapsUrl ? (
							<a
								href={mapsUrl}
								target="_blank"
								rel="noopener noreferrer"
								title="Բացել Google Maps-ում"
								className="text-sm text-slate-300 hover:text-white hover:underline underline-offset-4 transition-colors"
								suppressHydrationWarning
							>
								{contact.address}
							</a>
						) : (
							<span className="text-sm text-slate-300" suppressHydrationWarning>
								{contact.address}
							</span>
						)}
					</li>
				)}
			</ul>
		</div>
	);
}
