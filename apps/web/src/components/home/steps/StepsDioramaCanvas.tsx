import { type MutableRefObject, useEffect, useRef, useState } from "react";
import { isWebGLAvailable } from "../scene-shared/webgl-support";
import type { ProjectedLabel } from "./scene/camera-rig";
import type { StepsSceneController } from "./scene/steps-scene-controller";

interface StepsDioramaCanvasProps {
	scrollProgressRef: MutableRefObject<number>;
	onActiveStepChange: (stepIndex: number) => void;
	onFrameHudUpdate: (smoothProgress: number, projectedLabels: ProjectedLabel[]) => void;
	onReady?: () => void;
	onWebGLUnavailable: () => void;
}

export function StepsDioramaCanvas({
	scrollProgressRef,
	onActiveStepChange,
	onFrameHudUpdate,
	onReady,
	onWebGLUnavailable,
}: StepsDioramaCanvasProps) {
	const hostRef = useRef<HTMLDivElement | null>(null);
	const [shouldMount, setShouldMount] = useState(false);
	const onStepRef = useRef(onActiveStepChange);
	const onHudRef = useRef(onFrameHudUpdate);
	const onReadyRef = useRef(onReady);
	const onUnavailableRef = useRef(onWebGLUnavailable);

	onStepRef.current = onActiveStepChange;
	onHudRef.current = onFrameHudUpdate;
	onReadyRef.current = onReady;
	onUnavailableRef.current = onWebGLUnavailable;

	// Defer WebGL init until near viewport.
	useEffect(() => {
		const container = hostRef.current;
		if (!container || shouldMount) return;
		let idleHandle = 0;
		let timeoutHandle = 0;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					observer.disconnect();
					// Start heavy WebGL setup only when the main thread is idle.
					if (typeof window.requestIdleCallback === "function") {
						idleHandle = window.requestIdleCallback(() => setShouldMount(true), { timeout: 400 });
					} else {
						timeoutHandle = window.setTimeout(() => setShouldMount(true), 50);
					}
				}
			},
			{ rootMargin: "150px 0px" },
		);
		observer.observe(container);
		return () => {
			observer.disconnect();
			if (idleHandle && typeof window.cancelIdleCallback === "function") {
				window.cancelIdleCallback(idleHandle);
			}
			window.clearTimeout(timeoutHandle);
		};
	}, [shouldMount]);

	useEffect(() => {
		const container = hostRef.current;
		if (!container || !shouldMount) return;
		if (!isWebGLAvailable()) {
			onUnavailableRef.current();
			return;
		}
		let cancelled = false;
		let controller: StepsSceneController | null = null;

		const mount = async () => {
			try {
				const { StepsSceneController: Ctor } = await import("./scene/steps-scene-controller");
				if (cancelled) return;
				controller = new Ctor(container, {
					getScrollProgress: () => scrollProgressRef.current,
					onActiveStepChange: (idx) => {
						if (!cancelled) onStepRef.current(idx);
					},
					onFrameHudUpdate: (p, labels) => {
						if (!cancelled) onHudRef.current(p, labels);
					},
					onReady: () => {
						if (!cancelled) onReadyRef.current?.();
					},
					onError: () => {
						if (!cancelled) onUnavailableRef.current();
					},
				});
			} catch {
				if (!cancelled) onUnavailableRef.current();
			}
		};

		void mount();

		return () => {
			cancelled = true;
			controller?.dispose();
		};
	}, [scrollProgressRef, shouldMount]);

	return <div ref={hostRef} className="absolute inset-0 h-full w-full" />;
}
