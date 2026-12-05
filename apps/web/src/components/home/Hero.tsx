import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HeroSettingItem } from "@/lib/api/hero-setting";
import { splitHeroTitle } from "./hero/data";
import { HeroCopyBlock } from "./hero/HeroCopyBlock";
import { HeroFeatureDock } from "./hero/HeroFeatureDock";
import { HeroMobileShowcase } from "./hero/HeroMobileShowcase";
import { HeroStageCanvas } from "./hero/HeroStageCanvas";
import { HeroStageHud } from "./hero/HeroStageHud";
import { applyHeroOverlay } from "./hero/hero-overlay";
import "./hero/scene/hero-preload";
import { markHeroReady } from "./hero/scene/hero-ready";
import type { HeroSceneController } from "./hero/scene/hero-scene-controller";
import type { PaintVariant } from "./hero/scene/types";
import { useHeroScrollProgress } from "./hero/use-hero-scroll-progress";

export function Hero({ data }: { data?: HeroSettingItem | null }) {
	const { titleLine1, titleLine2 } = splitHeroTitle(data?.title);

	const trackRef = useRef<HTMLDivElement | null>(null);
	const stickyRef = useRef<HTMLDivElement | null>(null);
	const stageFrameRef = useRef<HTMLDivElement | null>(null);
	const controllerRef = useRef<HeroSceneController | null>(null);

	const copyRef = useRef<HTMLDivElement | null>(null);
	const copyVeilRef = useRef<HTMLDivElement | null>(null);
	const hudRef = useRef<HTMLDivElement | null>(null);
	const paintSelectorRef = useRef<HTMLDivElement | null>(null);
	const scrollCueRef = useRef<HTMLDivElement | null>(null);

	const [reducedMotion, setReducedMotion] = useState(false);
	const [webglFailed, setWebglFailed] = useState(false);
	const [paintVariant, setPaintVariant] = useState<PaintVariant>("pearl");

	useEffect(() => {
		const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
		const sync = () => setReducedMotion(mq.matches);
		sync();
		mq.addEventListener("change", sync);
		return () => mq.removeEventListener("change", sync);
	}, []);

	const interactiveEnabled = !reducedMotion && !webglFailed;

	useEffect(() => {
		if (reducedMotion || webglFailed) markHeroReady();
	}, [reducedMotion, webglFailed]);

	const overlayRefs = useMemo(
		() => ({
			copyRef,
			copyVeilRef,
			stageFrameRef,
			hudRef,
			paintRef: paintSelectorRef,
			scrollCueRef,
		}),
		[],
	);

	const handleScrollTarget = useCallback((p: number) => {
		controllerRef.current?.setScrollProgress(p);
	}, []);

	const progressRef = useHeroScrollProgress(
		trackRef,
		stickyRef,
		interactiveEnabled,
		handleScrollTarget,
	);
	const getProgress = useCallback(() => progressRef.current, [progressRef]);

	const handleSceneScrollUpdate = useCallback(
		(smoothProgress: number) => {
			applyHeroOverlay(smoothProgress, overlayRefs);
		},
		[overlayRefs],
	);

	const handleWebGLUnavailable = useCallback(() => setWebglFailed(true), []);

	useEffect(() => {
		if (interactiveEnabled) applyHeroOverlay(progressRef.current, overlayRefs);
	}, [interactiveEnabled, overlayRefs, progressRef]);

	return (
		<section className="relative overflow-x-clip bg-white dark:bg-slate-950">
			{interactiveEnabled ? (
				<div
					ref={trackRef}
					className="relative h-[235vh] overflow-clip bg-gradient-to-b from-[#eaf4ff] via-[#eef6ff] to-white dark:to-slate-950 sm:h-[265vh] lg:h-[295vh]"
				>
					<div
						ref={stickyRef}
						className="sticky top-16 flex h-[calc(100svh-4rem)] min-h-[480px] items-center justify-center overflow-hidden sm:top-20 sm:h-[calc(100svh-5rem)] sm:min-h-[540px]"
					>
						<div
							ref={stageFrameRef}
							className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#b8dcfa] via-[#dceeff] to-[#edf6ff]"
						>
							<HeroStageCanvas
								controllerRef={controllerRef}
								paintVariant={paintVariant}
								getInitialProgress={getProgress}
								onScrollUpdate={handleSceneScrollUpdate}
								onWebGLUnavailable={handleWebGLUnavailable}
								className="absolute inset-0 z-10"
							/>

							<div
								ref={copyVeilRef}
								aria-hidden="true"
								className="hero-copy-veil pointer-events-none absolute inset-x-0 top-0 z-15 h-[58%] lg:inset-y-0 lg:right-auto lg:h-auto lg:w-[56%]"
							/>

							<HeroCopyBlock
								data={data}
								copyRef={copyRef}
								titleLine1={titleLine1}
								titleLine2={titleLine2}
							/>

							<HeroStageHud
								paintVariant={paintVariant}
								hudRef={hudRef}
								paintSelectorRef={paintSelectorRef}
								scrollCueRef={scrollCueRef}
								onSelectPaint={setPaintVariant}
							/>
						</div>
					</div>
				</div>
			) : (
				<HeroMobileShowcase data={data} />
			)}

			<div className="container relative z-20 -mt-3 pb-6 sm:pb-8">
				<HeroFeatureDock />
			</div>
		</section>
	);
}
