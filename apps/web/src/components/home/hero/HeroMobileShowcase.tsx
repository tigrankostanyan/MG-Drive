import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Download } from "lucide-react";
import { useAuthModal } from "@/components/auth/auth-modal-context";
import { Button } from "@/components/ui/button";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { useSession } from "@/hooks/use-session";
import type { HeroSettingItem } from "@/lib/api/hero-setting";
import { getHeroImageUrl, pickHeroImage } from "@/lib/media";
import { safeImageSrc } from "@/lib/safe-url";
import { splitHeroTitle } from "./data";

export function HeroMobileShowcase({ data }: { data?: HeroSettingItem | null | undefined }) {
	const { user } = useSession();
	const { openAuthModal } = useAuthModal();
	const { install } = usePwaInstall();
	const { titleLine1, titleLine2 } = splitHeroTitle(data?.title);
	const customHeroImage =
		safeImageSrc(data?.background_image) ??
		safeImageSrc(getHeroImageUrl(pickHeroImage(data?.files))) ??
		null;

	return (
		<div className="min-h-[calc(100svh-4rem)] pt-5 pb-6 sm:min-h-[calc(100svh-5rem)] sm:pt-6 sm:pb-8">
			<div className="container">
				<div className="mb-3.5 inline-flex max-w-full items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1 sm:mb-4 sm:px-3.5">
					<span className="size-1.5 shrink-0 rounded-full bg-primary" />
					<span className="truncate text-[10px] font-extrabold uppercase tracking-wider text-primary sm:text-[11px]">
						MG Drive Ավտոդպրոց
					</span>
				</div>

				<h1 className="mb-3 text-[clamp(1.625rem,8vw,2.5rem)] font-black leading-[1.08] tracking-tight break-words text-slate-950 dark:text-white">
					<span className="block">{titleLine1}.</span>
					<span className="mt-1 block text-primary">{titleLine2}.</span>
				</h1>

				<p className="mb-5 text-[13.5px] font-medium leading-relaxed text-slate-600 dark:text-slate-300 sm:mb-6 sm:text-base">
					{data?.subtitle ||
						"Պրոֆեսիոնալ վարման դասեր Հայաստանում՝ տեսական խմբեր, քննական թեստեր և գործնական պարապմունքներ նոր սովորողների համար:"}
				</p>

				{customHeroImage && (
					<div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:mb-6 sm:rounded-3xl md:aspect-[16/9]">
						<img
							src={customHeroImage}
							alt="MG Drive ուսումնական մեքենա"
							width={1342}
							height={784}
							fetchPriority="high"
							decoding="async"
							className="h-full w-full object-cover object-center"
						/>
					</div>
				)}

				<div className="mb-5 flex flex-col gap-2.5 sm:flex-row sm:gap-3">
					{user ? (
						<Button
							asChild
							size="lg"
							className="min-h-11 w-full justify-center gap-2 rounded-full px-4 text-sm sm:w-auto sm:px-6 sm:text-[15px]"
						>
							<Link to="/tests">
								<span>{data?.primary_button_text || "Սկսել հիմա"}</span>
								<ArrowRight className="size-4 shrink-0" />
							</Link>
						</Button>
					) : (
						<Button
							type="button"
							size="lg"
							onClick={openAuthModal}
							className="min-h-11 w-full justify-center gap-2 rounded-full px-4 text-sm sm:w-auto sm:px-6 sm:text-[15px]"
						>
							<span>{data?.primary_button_text || "Սկսել հիմա"}</span>
							<ArrowRight className="size-4 shrink-0" />
						</Button>
					)}
					<Button
						type="button"
						variant="outline"
						size="lg"
						onClick={() => void install()}
						className="min-h-11 w-full justify-center gap-2 rounded-full px-4 text-sm sm:w-auto sm:px-6 sm:text-[15px]"
					>
						<Download className="size-4 shrink-0 text-primary" />
						<span>{data?.secondary_button_text || "Ներբեռնել App-ը"}</span>
					</Button>
				</div>

				<div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300 sm:text-[12px]">
					<span className="inline-flex items-center gap-1.5">
						<CheckCircle2 className="size-4 shrink-0 text-primary" /> ՀՀ ՃՈ հաստատված
					</span>
					<span className="inline-flex items-center gap-1.5">
						<CheckCircle2 className="size-4 shrink-0 text-primary" /> Սերտիֆիկացված հրահանգիչներ
					</span>
				</div>
			</div>
		</div>
	);
}
