import { Car, Users } from "lucide-react";
import g2 from "@/assets/gallery-2.webp";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";

export function AboutVisual({ imageSrc }: { imageSrc?: string | null }) {
	return (
		<div className="grid h-full gap-3.5 sm:gap-4 sm:grid-cols-[1.15fr_0.85fr] sm:grid-rows-2 relative">
			<RevealOnScroll delay={45} distance={32} className="sm:row-span-2 h-full">
				<div className="relative h-full overflow-hidden rounded-3xl min-h-[300px] sm:min-h-[360px] border border-slate-200/80 dark:border-white/10 bg-white dark:bg-white/[0.03] shadow-[0_18px_45px_-20px_rgba(15,23,42,0.16)] group">
					<img
						src={imageSrc ?? g2}
						alt="Ուսանող մեքենայի սրահում"
						width={800}
						height={640}
						loading="lazy"
						decoding="async"
						className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
					/>
					<div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent pointer-events-none" />
					<div className="absolute bottom-4 left-4 right-4 text-white pointer-events-none">
						<span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300 mb-1">
							<span className="size-1.5 rounded-full bg-primary" />
							Գործնական դասեր
						</span>
						<p className="font-display text-sm sm:text-[15px] font-bold leading-snug text-white">
							Վարելու իրական հմտություններ քաղաքային պայմաններում
						</p>
					</div>
				</div>
			</RevealOnScroll>

			<RevealOnScroll delay={95} distance={32} className="h-full">
				<div className="flex h-full flex-col justify-center gap-3 rounded-3xl bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.08)] transition-all duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-20px_rgba(37,99,235,0.16)] group">
					<div>
						<div className="flex items-center justify-between mb-2">
							<span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-white/50">
								Ավտոպարկ
							</span>
							<div className="grid size-9 place-items-center rounded-xl border border-primary/15 bg-primary/[0.07] text-primary transition-colors group-hover:bg-primary group-hover:text-white group-hover:border-primary">
								<Car className="size-4" />
							</div>
						</div>
						<p className="font-display text-3xl sm:text-4xl font-black tracking-tight text-slate-950 dark:text-white leading-none">
							20<span className="text-primary">+</span>
						</p>
						<h3 className="mt-1.5 text-sm font-bold text-slate-800 dark:text-white/90">
							Ուսումնական մեքենաներ
						</h3>
					</div>
					<p className="text-xs leading-relaxed text-slate-500 dark:text-white/55">
						Ժամանակակից, կոմֆորտ և կրկնակի կառավարմամբ մեքենաներ։
					</p>
				</div>
			</RevealOnScroll>

			<RevealOnScroll delay={120} distance={32} className="h-full">
				<div className="flex h-full flex-col justify-center gap-3 rounded-3xl bg-primary p-5 sm:p-6 text-white relative overflow-hidden shadow-[0_18px_40px_-18px_rgba(37,99,235,0.45)] transition-transform duration-300 hover:-translate-y-0.5 group">
					<div
						aria-hidden="true"
						className="pointer-events-none absolute -right-10 -top-10 size-44 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.22)_0%,transparent_68%)]"
					/>
					<div className="relative z-10 flex items-center justify-between">
						<div>
							<p className="font-display text-3xl sm:text-4xl font-black tracking-tight text-white leading-none">
								30<span className="text-white/75">+</span>
							</p>
							<p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] mt-1.5 text-white/85">
								Հրահանգիչներ
							</p>
						</div>
						<div className="grid size-9 place-items-center rounded-xl bg-white/15 text-white">
							<Users className="size-4" />
						</div>
					</div>

					<p className="text-xs leading-relaxed text-white/90 relative z-10 font-medium">
						Փորձառու հրահանգիչները առաջնորդում են սկսնակներին հստակությամբ և վստահությամբ։
					</p>
				</div>
			</RevealOnScroll>
		</div>
	);
}
