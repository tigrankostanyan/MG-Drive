import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Download } from "lucide-react";
import type { RefObject } from "react";
import { useAuthModal } from "@/components/auth/auth-modal-context";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { useSession } from "@/hooks/use-session";
import type { HeroSettingItem } from "@/lib/api/hero-setting";

interface HeroCopyBlockProps {
	data?: HeroSettingItem | null | undefined;
	copyRef: RefObject<HTMLDivElement | null>;
	titleLine1: string;
	titleLine2: string;
}

const TRUST_ITEMS = ["ՀՀ ՃՈ հաստատված", "Կրկնակի կառավարում", "Ճկուն գրաֆիկ"];

export function HeroCopyBlock({ data, copyRef, titleLine1, titleLine2 }: HeroCopyBlockProps) {
	const { user } = useSession();
	const { openAuthModal } = useAuthModal();
	const { install } = usePwaInstall();

	return (
		<div
			ref={copyRef}
			className="absolute inset-0 z-20 flex items-start pt-3.5 sm:pt-8 lg:items-center lg:pt-0"
			style={{ willChange: "transform, opacity" }}
		>
			<div className="container xl:px-20">
				<div className="max-w-full sm:max-w-[560px] lg:max-w-[560px] xl:max-w-[660px] 2xl:max-w-[740px]">
					<div className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full border border-blue-200/90 bg-white/95 px-3.5 py-1 shadow-sm sm:mb-4 sm:gap-2.5 sm:px-4 sm:py-1.5 xl:mb-5">
						<span className="size-1.5 shrink-0 rounded-full bg-primary sm:size-2" />
						<span className="truncate text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary sm:text-[11.5px] sm:tracking-[0.16em]">
							Արտիկ Ավտոդպրոց · MG Drive
						</span>
					</div>

					<h1
						style={{ lineHeight: 1.06 }}
						className="font-display text-[clamp(1.5rem,7.2vw,3rem)] font-black tracking-tight text-[#0a1936] drop-shadow-[0_2px_14px_rgba(255,255,255,0.75)] lg:text-[48px] xl:text-[58px] 2xl:text-[68px]"
					>
						<span className="block sm:whitespace-nowrap">{titleLine1}.</span>
						<span className="mt-1 block text-primary sm:mt-1.5 sm:whitespace-nowrap">
							{titleLine2}.
						</span>
					</h1>

					<p className="mt-3 max-w-[500px] text-[13.5px] font-semibold leading-relaxed text-slate-800 drop-shadow-[0_1px_10px_rgba(255,255,255,0.75)] sm:mt-4 sm:text-[15px] xl:mt-5 xl:max-w-[520px] xl:text-lg">
						{data?.subtitle ||
							"Պրոֆեսիոնալ վարման դասեր Արտիկում՝ տեսական խմբեր, քննական թեստեր և գործնական պարապմունքներ ժամանակակից ուսումնական մեքենաներով։"}
					</p>

					<div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3 xl:mt-7 xl:gap-3.5">
						{user ? (
							<Button
								asChild
								size="lg"
								className="group h-10 gap-1.5 rounded-full bg-blue-600 px-4 text-[13px] font-extrabold text-white shadow-[0_14px_32px_-8px_rgba(37,99,235,0.5)] transition-all hover:-translate-y-0.5 hover:bg-blue-500 sm:h-11 sm:gap-2 sm:px-6 sm:text-[14px] xl:h-12 xl:gap-2.5 xl:px-8 xl:text-[15px]"
							>
								<Link to="/tests">
									<span>{data?.primary_button_text || "Սկսել հիմա"}</span>
									<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
								</Link>
							</Button>
						) : (
							<Button
								type="button"
								size="lg"
								onClick={openAuthModal}
								className="group h-10 cursor-pointer gap-1.5 rounded-full bg-blue-600 px-4 text-[13px] font-extrabold text-white shadow-[0_14px_32px_-8px_rgba(37,99,235,0.5)] transition-all hover:-translate-y-0.5 hover:bg-blue-500 sm:h-11 sm:gap-2 sm:px-6 sm:text-[14px] xl:h-12 xl:gap-2.5 xl:px-8 xl:text-[15px]"
							>
								<span>{data?.primary_button_text || "Սկսել հիմա"}</span>
								<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
							</Button>
						)}
						<button
							type="button"
							onClick={() => void install()}
							className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 px-4 text-[12.5px] font-bold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white sm:h-11 sm:gap-2 sm:px-5 sm:text-[13.5px] xl:h-12 xl:px-6 xl:text-[14px]"
						>
							<Download className="size-3.5 text-blue-600 sm:size-4" />
							<span>{data?.secondary_button_text || "Ներբեռնել App-ը"}</span>
						</button>
					</div>

					<div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] font-bold text-slate-800 drop-shadow-[0_1px_8px_rgba(255,255,255,0.75)] sm:mt-5 sm:gap-x-5 sm:gap-y-2 sm:text-[12.5px] xl:mt-6">
						{TRUST_ITEMS.map((label) => (
							<span key={label} className="inline-flex items-center gap-1 sm:gap-1.5">
								<CheckCircle2 className="size-3.5 shrink-0 text-blue-600" /> {label}
							</span>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
