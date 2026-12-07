import { BookOpen, Car, ClipboardList, GraduationCap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { StepsDioramaCanvas } from "./steps/StepsDioramaCanvas";
import { StepsOverlayHud } from "./steps/StepsOverlayHud";
import type { ProjectedLabel } from "./steps/scene/camera-rig";
import { STEPS_CONTENT } from "./steps/steps-config";
import { useReducedMotion, useStepsScroll } from "./steps/use-steps-scroll";

const FALLBACK_ICONS = [ClipboardList, BookOpen, Car, GraduationCap] as const;

export function Steps() {
	const trackRef = useRef<HTMLDivElement | null>(null);
	const stickyRef = useRef<HTMLDivElement | null>(null);
	const pinRefs = useRef<(HTMLButtonElement | null)[]>([]);
	const pinSizesRef = useRef<Array<{ w: number; h: number }>>([]);
	const lastPinTransformsRef = useRef<string[]>([]);
	const headerRef = useRef<HTMLDivElement | null>(null);
	const headerHeightRef = useRef(112);
	const viewportRef = useRef({ w: 1280, h: 720 });

	const reducedMotion = useReducedMotion();
	const [webglFailed, setWebglFailed] = useState(false);
	const [activeStep, setActiveStep] = useState(-1);
	const activeStepRef = useRef(-1);
	activeStepRef.current = activeStep;

	const interactiveEnabled = !reducedMotion && !webglFailed;

	useEffect(() => {
		const el = stickyRef.current;
		if (!interactiveEnabled || !el) return;
		const sync = () => {
			const vw = el.clientWidth || 1280;
			const vh = el.clientHeight || 720;
			viewportRef.current = { w: vw, h: vh };
			headerHeightRef.current =
				headerRef.current?.getBoundingClientRect().height ?? (vw < 640 ? 124 : 112);
			pinSizesRef.current = pinRefs.current.map((pin) => ({
				w: pin?.offsetWidth || 160,
				h: pin?.offsetHeight || 36,
			}));
		};
		sync();
		const obs = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
		obs?.observe(el);
		return () => obs?.disconnect();
	}, [interactiveEnabled, activeStep]);

	const { scrollProgressRef, scrollToProgress } = useStepsScroll(
		trackRef,
		stickyRef,
		interactiveEnabled,
	);

	const handleFrameHudUpdate = useCallback(
		(_smoothProgress: number, projectedLabels: ProjectedLabel[]) => {
			const { w: vw, h: vh } = viewportRef.current;
			const isOverview = activeStepRef.current === -1;
			const headerBottom = isOverview ? headerHeightRef.current + 24 : vw < 640 ? 74 : 58;
			const bottomPad = vw < 576 ? 220 : vw < 640 ? 180 : 120;

			const placed: Array<{ idx: number; x: number; y: number; w: number; h: number }> = [];
			projectedLabels.forEach((pt, idx) => {
				const el = pinRefs.current[idx];
				if (!el) return;
				if (!pt.visible) {
					const hidden = "translate3d(-9999px, -9999px, 0)";
					if (lastPinTransformsRef.current[idx] !== hidden) {
						lastPinTransformsRef.current[idx] = hidden;
						el.style.transform = hidden;
					}
					return;
				}
				const cached = pinSizesRef.current[idx];
				const w = cached?.w || 160;
				const h = cached?.h || 36;
				const halfW = Math.min(vw * 0.48, w * 0.5 + 8);
				const cx = Math.max(halfW, Math.min(vw - halfW, pt.x));
				let cy = Math.max(headerBottom, Math.min(vh - bottomPad, pt.y));

				// Nudge overlapping overview badges apart so labels never collide.
				if (isOverview) {
					for (const prev of placed) {
						const minDx = (w + prev.w) * 0.5 + 10;
						const minDy = (h + prev.h) * 0.5 + 8;
						if (Math.abs(cx - prev.x) < minDx && Math.abs(cy - prev.y) < minDy) {
							cy = Math.min(vh - bottomPad, prev.y + minDy);
						}
					}
				}

				placed.push({ idx, x: cx, y: cy, w, h });
				const nextTransform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
				if (lastPinTransformsRef.current[idx] !== nextTransform) {
					lastPinTransformsRef.current[idx] = nextTransform;
					el.style.transform = nextTransform;
				}
			});
		},
		[],
	);

	if (!interactiveEnabled) {
		return (
			<section
				id="steps"
				className="relative bg-gradient-to-b from-[#d8e3ed] via-[#e9eff6] to-white dark:from-slate-900 dark:to-slate-950 py-20 sm:py-24 border-t border-slate-200/70 dark:border-white/10"
			>
				<div className="container">
					<div className="max-w-2xl mb-12">
						<div className="inline-flex items-center gap-2.5 mb-3">
							<span className="size-2 rounded-full bg-primary" />
							<span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
								Ինչպես է աշխատում
							</span>
						</div>
						<h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-black tracking-tight leading-[1.06] text-slate-950 dark:text-white">
							4 քայլ՝ <span className="text-primary">դեպի նպատակ</span>.
						</h2>
						<p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
							Առաջին գրանցումից մինչև վարորդական վկայական։
						</p>
					</div>

					<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{STEPS_CONTENT.map((step, idx) => {
							const Icon = FALLBACK_ICONS[idx] ?? ClipboardList;
							return (
								<div
									key={step.id}
									className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/10 p-6 shadow-sm"
								>
									<div className="flex items-center justify-between mb-4">
										<span className="font-mono text-xs font-bold tracking-[0.18em] text-primary">
											{step.num}
										</span>
										<Icon className="size-5 text-primary" />
									</div>
									<h3 className="font-display text-lg font-bold text-slate-950 dark:text-white mb-2">
										{step.title}
									</h3>
									<p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
										{step.description}
									</p>
								</div>
							);
						})}
					</div>
				</div>
			</section>
		);
	}

	return (
		<section
			id="steps"
			aria-label="Ընդամենը 4 քայլ՝ նպատակին հասնելու համար"
			className="relative border-t border-slate-200/70 dark:border-white/10 bg-[#cbd7e3]"
		>
			<div ref={trackRef} className="relative h-[380vh] overflow-clip sm:h-[440vh] lg:h-[520vh]">
				<div
					ref={stickyRef}
					className="sticky top-16 h-[calc(100svh-4rem)] min-h-[480px] w-full overflow-hidden sm:top-20 sm:h-[calc(100svh-5rem)] sm:min-h-[540px]"
				>
					<StepsDioramaCanvas
						scrollProgressRef={scrollProgressRef}
						onActiveStepChange={setActiveStep}
						onFrameHudUpdate={handleFrameHudUpdate}
						onWebGLUnavailable={() => setWebglFailed(true)}
					/>
					<StepsOverlayHud
						activeStep={activeStep}
						pinRefs={pinRefs}
						headerRef={headerRef}
						onSelectStep={scrollToProgress}
					/>
				</div>
			</div>
		</section>
	);
}
