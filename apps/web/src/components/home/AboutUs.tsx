import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import type { AboutSettingItem } from "@/lib/api/about-setting";
import { getAboutImageUrl, pickAboutImage } from "@/lib/media";
import { safeImageSrc } from "@/lib/safe-url";
import { AboutVisual } from "./about/AboutVisual";
import { ABOUT_FEATURES } from "./about/data";

const DEFAULT_TITLE = "Անվտանգ վարման լավագույն դպրոցը";
const LEGACY_LONG_TITLE = "Անվտանգ վարում սովորելու լավագույն վայրը";
const DEFAULT_DESCRIPTION =
	"Մենք տրամադրում ենք բարձրակարգ վարորդական կրթություն անհատական մոտեցմամբ, ժամանակակից մեքենաներով և անվտանգության վրա հիմնված ուսուցման մեթոդներով:";

function splitTwoLineTitle(text: string): { lead: string; accent: string } {
	const words = text.split(/\s+/).filter(Boolean);
	if (words.length <= 1) return { lead: text, accent: "" };
	const splitAt = Math.ceil(words.length / 2);
	return {
		lead: words.slice(0, splitAt).join(" "),
		accent: words.slice(splitAt).join(" "),
	};
}

export function AboutUs({ data }: { data?: AboutSettingItem | null }) {
	const imageSrc =
		safeImageSrc(data?.image_url) ??
		safeImageSrc(getAboutImageUrl(pickAboutImage(data?.files))) ??
		null;
	const rawTitle = (data?.title?.trim() || DEFAULT_TITLE).replace(/[.։]+$/, "");
	const title = rawTitle === LEGACY_LONG_TITLE ? DEFAULT_TITLE : rawTitle;
	const { lead: titleLead, accent: titleAccent } = splitTwoLineTitle(title);
	const description = data?.description?.trim() || DEFAULT_DESCRIPTION;

	return (
		<section
			id="about"
			className="relative overflow-hidden bg-[#f7f8fa] dark:bg-slate-950 text-slate-950 dark:text-white py-12 sm:py-16 lg:py-20 border-t border-slate-200/70 dark:border-white/10"
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.08)_0%,transparent_70%)]"
			/>

			<div className="container relative z-10">
				<div className="grid gap-8 lg:gap-10 xl:gap-12 lg:grid-cols-12 lg:items-stretch">
					<div className="lg:col-span-6 flex flex-col justify-between">
						<RevealOnScroll>
							<div className="inline-flex items-center gap-2 mb-3">
								<span className="size-2 rounded-full bg-primary" />
								<span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
									Մեր մասին
								</span>
							</div>
							<h2 className="font-display text-3xl sm:text-5xl lg:text-[48px] xl:text-[54px] font-black tracking-tight leading-[1.06] text-slate-950 dark:text-white">
								<span className="block">{titleLead}</span>
								{titleAccent ? (
									<span className="block text-primary">
										{titleAccent}
										<span className="text-slate-950 dark:text-white">.</span>
									</span>
								) : null}
							</h2>
							<p className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-400 font-medium max-w-xl">
								{description}
							</p>
						</RevealOnScroll>

						<div className="mt-6 space-y-3.5">
							{ABOUT_FEATURES.map((item, idx) => (
								<RevealOnScroll key={item.title} delay={idx * 45} distance={32}>
									<div className="group rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-white/[0.03] p-4 sm:p-5 shadow-[0_8px_30px_-18px_rgba(15,23,42,0.08)] transition-all duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-20px_rgba(37,99,235,0.16)]">
										<div className="flex items-start gap-3 sm:gap-4">
											<div className="mt-0.5 flex items-center gap-2 sm:gap-2.5 shrink-0">
												<span className="font-mono text-xs font-bold text-primary">0{idx + 1}</span>
												<div className="grid size-9 sm:size-10 place-items-center rounded-xl border border-primary/15 bg-primary/[0.07] text-primary transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white">
													<item.Icon className="size-4 sm:size-4.5" />
												</div>
											</div>
											<div className="min-w-0">
												<h3 className="font-display text-[15px] sm:text-base lg:text-[17px] font-bold text-slate-950 dark:text-white tracking-tight group-hover:text-primary transition-colors">
													{item.title}
												</h3>
												<p className="mt-1 text-xs sm:text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
													{item.desc}
												</p>
											</div>
										</div>
									</div>
								</RevealOnScroll>
							))}
						</div>
					</div>

					<div className="lg:col-span-6 h-full">
						<AboutVisual imageSrc={imageSrc} />
					</div>
				</div>

				<RevealOnScroll delay={50} distance={28} className="mt-6">
					<Link
						to="/groups"
						className="group inline-flex items-center gap-3 rounded-full border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.06] pl-5 pr-2 py-2 text-sm font-bold text-slate-900 dark:text-white shadow-xs transition-all duration-300 hover:border-primary/50 hover:shadow-md"
					>
						<span>Տեսնել խմբերը</span>
						<span className="grid size-8 place-items-center rounded-full bg-primary text-white transition-transform duration-300 group-hover:scale-105 group-hover:rotate-12">
							<ArrowUpRight className="size-4" />
						</span>
					</Link>
				</RevealOnScroll>
			</div>
		</section>
	);
}
