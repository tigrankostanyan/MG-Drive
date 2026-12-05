import { HERO_DOCK_FEATURES } from "./data";

export function HeroFeatureDock() {
	return (
		<div className="relative z-20 mt-6 -mb-3 translate-y-3 w-full sm:mt-10 sm:-mb-5 sm:translate-y-5 lg:mt-14 lg:-mb-7 lg:translate-y-7">
			<div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/95 p-2.5 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.45)] sm:p-4 lg:rounded-3xl lg:p-5 2xl:p-6">
				<div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

				<div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-5 lg:gap-3 2xl:gap-4">
					{HERO_DOCK_FEATURES.map(({ Icon, title, desc, isLast }) => {
						const edgeClass = isLast
							? "col-span-1 sm:col-span-2 lg:col-span-1"
							: "lg:border-r lg:border-white/10 lg:pr-3 xl:pr-4 2xl:pr-6";
						return (
							<div
								key={title}
								className={`group relative flex cursor-default items-center gap-2.5 rounded-xl p-2 transition-all duration-300 hover:bg-white/[0.04] sm:gap-3.5 sm:p-2.5 2xl:p-3 ${edgeClass}`}
							>
								<div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/15 text-blue-400 transition-all duration-300 group-hover:scale-105 group-hover:border-primary group-hover:bg-primary group-hover:text-white group-hover:shadow-[0_0_20px_rgba(4,77,218,0.35)] sm:size-11 2xl:size-12 2xl:rounded-2xl">
									<Icon className="size-4.5 sm:size-5 2xl:size-5.5" />
								</div>
								<div className="min-w-0">
									<p className="break-words text-[11px] font-black uppercase leading-tight tracking-normal text-white transition-colors group-hover:text-blue-300 sm:text-[12px] sm:tracking-wider 2xl:text-[13px]">
										{title}
									</p>
									<p className="mt-0.5 line-clamp-2 text-[10.5px] font-medium leading-snug text-slate-400 sm:line-clamp-1 sm:text-[11px] 2xl:text-[12px]">
										{desc}
									</p>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
