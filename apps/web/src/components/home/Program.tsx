import { Link } from "@tanstack/react-router";
import { ArrowRight, Car, type LucideIcon, MonitorPlay, Zap } from "lucide-react";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import type { ProgramCardItem } from "@/lib/api/types";

const ICON_MAP: Record<string, LucideIcon> = {
	monitor: MonitorPlay,
	zap: Zap,
	car: Car,
};

const PROGRAM_CARDS: {
	icon: LucideIcon;
	label: string;
	value: string;
	unit: string;
	schedule: string;
	note: string;
}[] = [
	{
		icon: MonitorPlay,
		label: "Տեսություն",
		value: "30",
		unit: "ժ",
		schedule: "Շաբաթական 3 անգամ · 2 ժամ",
		note: "Խմբային և առցանց քննարկումներ",
	},
	{
		icon: Car,
		label: "Պրակտիկա",
		value: "16",
		unit: "ժ",
		schedule: "Անհատական · ձեր գրաֆիկով",
		note: "Քաղաքային երթևեկություն և ավտոդրոմ",
	},
	{
		icon: Zap,
		label: "Ընդհանուր",
		value: "2.5",
		unit: "ամիս",
		schedule: "46 դասաժամ · 10 շաբաթ",
		note: "Ամբողջական պատրաստում քննությանը",
	},
];

function toProgramCards(cards?: ProgramCardItem[] | null) {
	if (!cards?.length) return PROGRAM_CARDS.map((card) => ({ ...card, key: card.label }));
	return cards.map((card) => ({
		key: String(card.id),
		icon: ICON_MAP[card.icon] ?? Car,
		label: card.label,
		value: card.value,
		unit: card.unit,
		schedule: card.schedule,
		note: card.note,
	}));
}

export function Program({ cards }: { cards?: ProgramCardItem[] | null }) {
	const items = toProgramCards(cards);

	return (
		<section
			id="program"
			className="relative z-10 overflow-hidden bg-[#f7f8fa] dark:bg-slate-950 text-slate-950 dark:text-white py-20 sm:py-24 lg:py-32 border-t border-slate-200/70 dark:border-white/10"
		>
			<div className="container relative z-10">
				<RevealOnScroll>
					<div className="pb-12 sm:pb-16">
						<div className="inline-flex items-center gap-2.5 mb-4">
							<span className="size-2 rounded-full bg-primary" />
							<span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
								Տևողություն և պլան
							</span>
						</div>
						<h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-black tracking-tight leading-[1.06] text-slate-950 dark:text-white">
							Ուսումնական <span className="text-primary">ծրագիր</span>.
						</h2>
						<p className="mt-4 text-sm sm:text-[15px] text-slate-500 dark:text-slate-400 font-medium leading-snug text-balance">
							Տեսական և գործնական պարապմունքներ՝ մեկ ծրագրում։
						</p>
					</div>
				</RevealOnScroll>

				<div className="border-t border-slate-200/90 dark:border-white/10 divide-y divide-slate-200/90 dark:divide-white/10">
					{items.map((card, idx) => (
						<RevealOnScroll key={card.key} delay={idx * 35} distance={68}>
							<Link
								to="/contact"
								className="group relative grid grid-cols-1 lg:grid-cols-12 items-center gap-5 lg:gap-8 py-8 sm:py-10 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-3xl transition-all duration-300 hover:bg-white dark:hover:bg-white/[0.04] hover:shadow-[0_14px_40px_-20px_rgba(15,23,42,0.12)]"
							>
								<div className="lg:col-span-4 flex items-center gap-3 sm:gap-4 min-w-0">
									<span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500 w-5 sm:w-6 shrink-0">
										0{idx + 1}
									</span>
									<span className="size-2.5 rounded-full bg-primary opacity-0 -translate-x-2 transition-[opacity,transform] duration-300 group-hover:opacity-100 group-hover:translate-x-0 shrink-0" />
									<div className="flex items-center gap-3 sm:gap-3.5 -translate-x-5 group-hover:translate-x-0 transition-transform duration-300 min-w-0">
										<div className="grid size-10 sm:size-11 place-items-center rounded-xl sm:rounded-2xl bg-slate-200/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors duration-300 group-hover:bg-primary group-hover:text-white shrink-0">
											<card.icon className="size-4.5 sm:size-5" />
										</div>
										<h3 className="font-display text-xl sm:text-3xl lg:text-[34px] font-black tracking-tight break-words text-slate-950 dark:text-white transition-colors group-hover:text-primary">
											{card.label}
										</h3>
									</div>
								</div>

								<div className="lg:col-span-3 flex items-baseline gap-2 pl-0 min-[360px]:pl-8 sm:pl-10 lg:pl-0">
									<span className="font-display text-3xl sm:text-5xl lg:text-[52px] font-black tracking-tight text-slate-950 dark:text-white tabular-nums">
										{card.value}
									</span>
									<span className="font-display text-lg sm:text-2xl font-bold text-primary">
										{card.unit}
									</span>
								</div>

								<div className="lg:col-span-5 flex items-center justify-between gap-3 sm:gap-4 pl-0 min-[360px]:pl-8 sm:pl-10 lg:pl-0">
									<div className="space-y-1 min-w-0">
										<p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200">
											{card.schedule}
										</p>
										<p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
											{card.note}
										</p>
									</div>
									<span className="grid size-11 sm:size-12 shrink-0 place-items-center rounded-full border border-slate-300/90 dark:border-white/15 bg-white dark:bg-transparent text-slate-700 dark:text-white transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-white group-hover:translate-x-1">
										<ArrowRight className="size-4.5" />
									</span>
								</div>
							</Link>
						</RevealOnScroll>
					))}
				</div>
			</div>
		</section>
	);
}
