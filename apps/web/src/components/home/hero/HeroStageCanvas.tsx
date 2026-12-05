import { type MutableRefObject, useEffect, useRef } from "react";
import { isWebGLAvailable } from "../scene-shared/webgl-support";
import { loadHeroControllerModule } from "./scene/hero-preload";
import { markHeroReady } from "./scene/hero-ready";
import type { HeroSceneController } from "./scene/hero-scene-controller";
import type { PaintVariant } from "./scene/types";

interface HeroStageCanvasProps {
	controllerRef: MutableRefObject<HeroSceneController | null>;
	paintVariant: PaintVariant;
	getInitialProgress: () => number;
	onScrollUpdate?: ((progress: number) => void) | undefined;
	onWebGLUnavailable?: (() => void) | undefined;
	className?: string;
}

export function HeroStageCanvas({
	controllerRef,
	paintVariant,
	getInitialProgress,
	onScrollUpdate,
	onWebGLUnavailable,
	className = "",
}: HeroStageCanvasProps) {
	const hostRef = useRef<HTMLDivElement | null>(null);
	const onScrollRef = useRef(onScrollUpdate);
	onScrollRef.current = onScrollUpdate;
	const onUnavailableRef = useRef(onWebGLUnavailable);
	onUnavailableRef.current = onWebGLUnavailable;
	const getInitProgressRef = useRef(getInitialProgress);
	getInitProgressRef.current = getInitialProgress;
	const paintRef = useRef(paintVariant);
	paintRef.current = paintVariant;

	useEffect(() => {
		const container = hostRef.current;
		if (!container) return;
		if (!isWebGLAvailable()) {
			markHeroReady();
			onUnavailableRef.current?.();
			return;
		}
		let cancelled = false;
		let controller: HeroSceneController | null = null;

		const mount = async () => {
			try {
				const { HeroSceneController: Ctor } = await loadHeroControllerModule();
				if (cancelled) return;
				controller = new Ctor(
					container,
					{
						onReady: () => markHeroReady(),
						onError: () => {
							markHeroReady();
							if (!cancelled) onUnavailableRef.current?.();
						},
						onScrollUpdate: (progress) => {
							if (!cancelled) onScrollRef.current?.(progress);
						},
					},
					getInitProgressRef.current(),
				);
				controller.setPaintVariant(paintRef.current);
				controllerRef.current = controller;
			} catch {
				markHeroReady();
				if (!cancelled) onUnavailableRef.current?.();
			}
		};
		void mount();

		return () => {
			cancelled = true;
			controller?.dispose();
			if (controllerRef.current === controller) controllerRef.current = null;
		};
	}, [controllerRef]);

	useEffect(() => {
		controllerRef.current?.setPaintVariant(paintVariant);
	}, [paintVariant, controllerRef]);

	return <div ref={hostRef} className={`relative h-full w-full ${className}`} />;
}
