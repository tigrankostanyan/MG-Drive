import { BookOpen, Car, ClipboardList, GraduationCap } from "lucide-react";
import type { RefObject } from "react";
import { STEPS_CONTENT } from "./steps-config";

const STEP_ICONS = [ClipboardList, BookOpen, Car, GraduationCap] as const;

interface StepsOverlayHudProps {
	activeStep: number;
	pinRefs: RefObject<(HTMLButtonElement | null)[]>;
	headerRef: RefObject<HTMLDivElement | null>;
	onSelectStep: (scrollProgress: number) => void;
}

export function StepsOverlayHud({
	activeStep,
	pinRefs,
	headerRef,
	onSelectStep,
}: StepsOverlayHudProps) {
	const current = activeStep >= 0 ? (STEPS_CONTENT[activeStep] ?? null) : null;
	const CurrentIcon = activeStep >= 0 ? (STEP_ICONS[activeStep] ?? ClipboardList) : null;
	const isOverview = activeStep === -1;

	return (
		<div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
			<div className="relative">
				<div
					ref={headerRef}
					className={`mx-auto max-w-5xl px-4 pt-3 sm:pt-4 pb-2 text-center transition-all duration-300 ${
						isOverview ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
					}`}
				>
					<h2 className="font-display text-[clamp(1.6rem,4.6vw,3.1rem)] font-black tracking-tight leading-[1.08] text-slate-950 drop-shadow-[0_2px_12px_rgba(255,255,255,0.9)]">
						4 քայլ՝ <span className="text-primary">դեպի նպատակ</span>
						<span className="text-slate-950">.</span>
					</h2>
					<p className="mt-1.5 sm:mt-2 text-xs sm:text-sm font-medium text-slate-600">
						Առաջին գրանցումից մինչև վարորդական վկայական։
					</p>
				</div>

				<div
					className={`container pointer-events-none absolute top-3 sm:top-4 left-0 right-0 flex items-center transition-all duration-300 ${
						isOverview ? "opacity-0 -translate-y-2" : "opacity-100 translate-y-0"
					}`}
				>
					<div className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/82 backdrop-blur-md px-3 py-1 sm:px-3.5 sm:py-1.5 border border-white/90 shadow-sm">
						<span className="size-1.5 shrink-0 rounded-full bg-primary" />
						<span className="truncate font-display text-[11px] sm:text-xs font-bold text-slate-800">
							4 քայլ՝ դեպի նպատակ
						</span>
					</div>
				</div>
			</div>

			<div className="pointer-events-none absolute inset-0 overflow-hidden">
				{STEPS_CONTENT.map((step, idx) => {
					const isActive = activeStep === idx;
					const visibleInState = isOverview || isActive;
					return (
						<button
							key={step.id}
							ref={(el) => {
								if (pinRefs.current) pinRefs.current[idx] = el;
							}}
							type="button"
							tabIndex={visibleInState ? 0 : -1}
							aria-hidden={!visibleInState}
							onClick={() => onSelectStep(step.scrollAnchor)}
							style={{ transform: "translate3d(-9999px, -9999px, 0)" }}
							className={`absolute top-0 left-0 flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-[13px] font-bold whitespace-nowrap transition-[opacity,background-color,border-color,color] duration-300 shadow-lg backdrop-blur-md border cursor-pointer ${
								visibleInState ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
							} ${
								isActive
									? "bg-primary text-white border-blue-400 shadow-primary/30"
									: "bg-white/92 text-slate-900 border-white/90 hover:bg-white hover:border-primary/50"
							}`}
						>
							<span
								className={`font-mono text-[9.5px] sm:text-[10px] font-black px-1.5 py-0.5 rounded-full ${
									isActive ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
								}`}
							>
								{step.num}
							</span>
							<span>{step.title}</span>
						</button>
					);
				})}
			</div>

			<div className="container relative pb-24 min-[576px]:pb-4 sm:pb-6">
				<div className="min-h-[84px] flex items-end">
					{current && CurrentIcon ? (
						<div
							key={current.id}
							className="pointer-events-auto w-full max-w-[calc(100%-3.5rem)] sm:max-w-sm rounded-2xl bg-white/92 backdrop-blur-xl border border-white p-3 sm:p-4 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.22)] opacity-100 transition-all duration-300"
						>
							<div className="flex items-center gap-2.5 mb-1.5">
								<span className="grid size-7 place-items-center rounded-xl bg-primary/10 text-primary">
									<CurrentIcon className="size-3.5" />
								</span>
								<span className="font-mono text-[10px] font-bold tracking-[0.18em] text-primary uppercase">
									Քայլ {current.num}
								</span>
							</div>
							<h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
								{current.title}
							</h3>
							<p className="mt-1 text-xs leading-relaxed text-slate-600">{current.description}</p>
						</div>
					) : null}
				</div>
			</div>
		</div>
	);
}
