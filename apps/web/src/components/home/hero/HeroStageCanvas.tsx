import { type MutableRefObject, useEffect, useRef, useState } from "react";
import { isWebGLAvailable } from "../scene-shared/webgl-support";
import { loadHeroControllerModule } from "./scene/hero-preload";
import { isHeroReady, markHeroReady } from "./scene/hero-ready";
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

const CLIENT_NAV_MOUNT_DELAY_MS = 280;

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

	// On client-side return to "/", fade the WebGL canvas in after the nav transition settles
	// so synchronous WebGL/shader init never freezes the mobile bottom bar animation.
	const [isClientReturn] = useState(() => isHeroReady());
	const [canvasVisible, setCanvasVisible] = useState(() => !isClientReturn);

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
		let delayTimer = 0;
		let rafId = 0;

		const mount = async () => {
			try {
				const { HeroSceneController: Ctor } = await loadHeroControllerModule();
				if (cancelled) return;
				controller = new Ctor(
					container,
					{
						onReady: () => {
							markHeroReady();
							if (!cancelled) setCanvasVisible(true);
						},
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
				if (!cancelled) setCanvasVisible(true);
			} catch {
				markHeroReady();
				if (!cancelled) onUnavailableRef.current?.();
			}
		};

		if (isClientReturn) {
			delayTimer = window.setTimeout(() => {
				rafId = window.requestAnimationFrame(() => {
					if (!cancelled) void mount();
				});
			}, CLIENT_NAV_MOUNT_DELAY_MS);
		} else {
			void mount();
		}

		return () => {
			cancelled = true;
			window.clearTimeout(delayTimer);
			window.cancelAnimationFrame(rafId);
			controller?.dispose();
			if (controllerRef.current === controller) controllerRef.current = null;
		};
	}, [controllerRef, isClientReturn]);

	useEffect(() => {
		controllerRef.current?.setPaintVariant(paintVariant);
	}, [paintVariant, controllerRef]);

	return (
		<div
			ref={hostRef}
			className={`relative h-full w-full transition-opacity duration-300 ease-out ${
				canvasVisible ? "opacity-100" : "opacity-0"
			} ${className}`}
		/>
	);
}
