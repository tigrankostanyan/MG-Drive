import { ArrowUpRight, Check, Clock, Copy, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ContactItem } from "@/lib/api/types";
import { copyToClipboard, getGoogleMapsUrl } from "@/lib/contact-actions";
import { formatDays, normalizeWorkingHours } from "@/lib/working-hours";
import { ContactSocial } from "./ContactSocial";
import {
	DEFAULT_ADDRESS,
	DEFAULT_EMAIL,
	DEFAULT_EMAIL_HREF,
	DEFAULT_PHONE,
	DEFAULT_WORKING_HOURS,
	mailHref,
} from "./data";

export function ContactInfoPanel({ contact }: { contact: ContactItem | null }) {
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	const phoneDisplay = contact?.phone || DEFAULT_PHONE;
	const emailDisplay = contact?.email || DEFAULT_EMAIL;
	const addressDisplay = contact?.address || DEFAULT_ADDRESS;
	const mapsUrl = getGoogleMapsUrl(addressDisplay);

	const workingHoursRules = useMemo(() => {
		const normalized = normalizeWorkingHours(contact?.workingHours).filter(
			(rule) => rule.days.length > 0 || rule.hours.trim(),
		);
		return normalized.length > 0 ? normalized : DEFAULT_WORKING_HOURS;
	}, [contact?.workingHours]);

	const handleCopyPhone = async () => {
		const ok = await copyToClipboard(phoneDisplay);
		if (ok) {
			setCopied(true);
			if (timerRef.current) clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => setCopied(false), 2000);
		}
	};

	return (
		<div className="lg:col-span-5">
			<div className="h-full rounded-3xl bg-white border border-slate-200/80 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.12)] p-4 min-[360px]:p-6 sm:p-8 lg:p-9 flex flex-col justify-between">
				<div>
					<h2 className="font-display text-2xl sm:text-[26px] font-black text-slate-950 tracking-tight mb-3">
						Կոնտակտային տվյալներ
					</h2>
					<p className="text-sm text-slate-500 leading-relaxed mb-7">
						Ունե՞ք հարցեր դասընթացների, քննական թեստերի կամ գրանցման վերաբերյալ։ Մեր թիմը միշտ
						պատրաստ է օգնել Ձեզ և արագ արձագանքել։
					</p>

					<div className="divide-y divide-slate-100">
						{/* Phone */}
						<button
							type="button"
							onClick={handleCopyPhone}
							title={copied ? "Պատճենվեց" : "Սեղմեք՝ համարը պատճենելու համար"}
							className="w-full text-left flex items-center justify-between gap-4 py-4 first:pt-1 transition-colors group cursor-pointer"
						>
							<div className="flex items-start gap-4 min-w-0">
								<div
									className={`size-11 rounded-2xl border flex items-center justify-center shrink-0 transition-colors ${
										copied
											? "bg-emerald-50 border-emerald-200 text-emerald-600"
											: "bg-primary/[0.06] border-primary/15 text-primary group-hover:bg-primary group-hover:text-white group-hover:border-primary"
									}`}
								>
									{copied ? <Check className="size-5" /> : <Phone className="size-5" />}
								</div>
								<div className="min-w-0">
									<p className="text-sm font-bold text-slate-900 mb-0.5">Հեռախոսահամար</p>
									<span
										className={`text-sm font-medium tabular-nums transition-colors ${
											copied
												? "text-emerald-600 font-semibold"
												: "text-slate-500 group-hover:text-primary"
										}`}
										suppressHydrationWarning
									>
										{copied ? "Պատճենվեց" : phoneDisplay}
									</span>
								</div>
							</div>
							{!copied && (
								<Copy className="size-4 text-slate-400 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-all shrink-0" />
							)}
						</button>

						{/* Email */}
						<a
							href={mailHref(contact?.email, DEFAULT_EMAIL_HREF)}
							title="Գրել նամակ"
							className="w-full flex items-center justify-between gap-4 py-4 transition-colors group"
						>
							<div className="flex items-start gap-4 min-w-0">
								<div className="size-11 rounded-2xl bg-primary/[0.06] border border-primary/15 flex items-center justify-center text-primary shrink-0 transition-colors group-hover:bg-primary group-hover:text-white group-hover:border-primary">
									<Mail className="size-5" />
								</div>
								<div className="min-w-0">
									<p className="text-sm font-bold text-slate-900 mb-0.5">Էլ․ փոստ</p>
									<span
										className="text-sm font-medium text-slate-500 group-hover:text-primary transition-colors break-all"
										suppressHydrationWarning
									>
										{emailDisplay}
									</span>
								</div>
							</div>
							<ArrowUpRight className="size-4 text-slate-400 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-all shrink-0" />
						</a>

						{/* Working Hours */}
						{workingHoursRules.length > 0 && (
							<div className="flex items-start gap-4 py-4">
								<div className="size-11 rounded-2xl bg-primary/[0.06] border border-primary/15 flex items-center justify-center text-primary shrink-0 mt-0.5">
									<Clock className="size-5" />
								</div>
								<div className="min-w-0 flex-1">
									<p className="text-sm font-bold text-slate-900 mb-1.5">Աշխատանքային ժամեր</p>
									<ul className="space-y-1">
										{workingHoursRules.map((rule, idx) => {
											const daysLabel = formatDays(rule.days);
											const hoursLabel = rule.hours.trim();
											return (
												<li
													key={`${daysLabel}-${hoursLabel}-${idx}`}
													className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-sm"
												>
													{daysLabel ? (
														<>
															<span className="text-slate-500 font-medium">{daysLabel}</span>
															<span className="text-slate-800 font-semibold tabular-nums shrink-0">
																{hoursLabel || "—"}
															</span>
														</>
													) : (
														<span className="text-slate-600 font-medium">{hoursLabel}</span>
													)}
												</li>
											);
										})}
									</ul>
								</div>
							</div>
						)}

						{/* Address */}
						{mapsUrl ? (
							<a
								href={mapsUrl}
								target="_blank"
								rel="noopener noreferrer"
								title="Բացել Google Maps-ում"
								className="w-full flex items-center justify-between gap-4 py-4 last:pb-1 transition-colors group"
							>
								<div className="flex items-start gap-4 min-w-0">
									<div className="size-11 rounded-2xl bg-primary/[0.06] border border-primary/15 flex items-center justify-center text-primary shrink-0 transition-colors group-hover:bg-primary group-hover:text-white group-hover:border-primary">
										<MapPin className="size-5" />
									</div>
									<div className="min-w-0">
										<p className="text-sm font-bold text-slate-900 mb-0.5">Մեր հասցեն</p>
										<span
											className="text-sm font-medium text-slate-500 group-hover:text-primary transition-colors"
											suppressHydrationWarning
										>
											{addressDisplay}
										</span>
									</div>
								</div>
								<ArrowUpRight className="size-4 text-slate-400 opacity-50 group-hover:opacity-100 group-hover:text-primary transition-all shrink-0" />
							</a>
						) : (
							<div className="flex items-start gap-4 py-4 last:pb-1">
								<div className="size-11 rounded-2xl bg-primary/[0.06] border border-primary/15 flex items-center justify-center text-primary shrink-0">
									<MapPin className="size-5" />
								</div>
								<div className="min-w-0">
									<p className="text-sm font-bold text-slate-900 mb-0.5">Մեր հասցեն</p>
									<span className="text-sm font-medium text-slate-500" suppressHydrationWarning>
										{addressDisplay}
									</span>
								</div>
							</div>
						)}
					</div>
				</div>

				<ContactSocial contact={contact} />
			</div>
		</div>
	);
}
