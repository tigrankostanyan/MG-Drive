import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GALLERY_PHASES } from "./gallery/gallery-config";
import { createGalleryIntroCars } from "./gallery/gallery-intro-cars";
import { createGalleryPointerController } from "./gallery/gallery-pointer-controller";
import { createRibbonCards } from "./gallery/gallery-ribbon-cards";
import { buildSplineLut, CAMERA_FOV } from "./gallery/gallery-ribbon-spline";
import { createGalleryStudioLight } from "./gallery/gallery-studio-light";
import type { GalleryCard } from "./gallery-data";

interface Gallery3DCanvasProps {
	items: GalleryCard[];
	scrollProgressRef: React.MutableRefObject<number>;
	manualOffsetRef: React.MutableRefObject<number>;
	onSelectCard: (card: GalleryCard) => void;
	onHoverCard?: (card: GalleryCard | null, index: number) => void;
	onWebGLUnavailable?: () => void;
}

import { isWebGLAvailable } from "./scene-shared/webgl-support";

export function Gallery3DCanvas({
	items,
	scrollProgressRef,
	manualOffsetRef,
	onSelectCard,
	onHoverCard,
	onWebGLUnavailable,
}: Gallery3DCanvasProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [shouldMount, setShouldMount] = useState(false);
	const onSelectCardRef = useRef(onSelectCard);
	const onHoverCardRef = useRef(onHoverCard);
	const onWebGLUnavailableRef = useRef(onWebGLUnavailable);

	useEffect(() => {
		onSelectCardRef.current = onSelectCard;
	}, [onSelectCard]);
	useEffect(() => {
		onHoverCardRef.current = onHoverCard;
	}, [onHoverCard]);
	useEffect(() => {
		onWebGLUnavailableRef.current = onWebGLUnavailable;
	}, [onWebGLUnavailable]);

	useEffect(() => {
		const container = containerRef.current;
		if (!container || shouldMount) return;
		let idleHandle = 0;
		let timeoutHandle = 0;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					observer.disconnect();
					if (typeof window.requestIdleCallback === "function") {
						idleHandle = window.requestIdleCallback(() => setShouldMount(true), { timeout: 400 });
					} else {
						timeoutHandle = window.setTimeout(() => setShouldMount(true), 50);
					}
				}
			},
			{ rootMargin: "200px 0px" },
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

	const itemsKey = items.map((item) => `${item.id}:${item.img}`).join("|");
	const itemsRef = useRef(items);
	itemsRef.current = items;

	useEffect(() => {
		if (!itemsKey || !shouldMount) return;
		const currentItems = itemsRef.current;
		const container = containerRef.current;
		if (!container || currentItems.length === 0) return;

		if (!isWebGLAvailable()) {
			onWebGLUnavailableRef.current?.();
			return;
		}

		let renderer: THREE.WebGLRenderer;
		try {
			renderer = new THREE.WebGLRenderer({
				antialias: true,
				alpha: true,
				powerPreference: "high-performance",
			});
		} catch {
			onWebGLUnavailableRef.current?.();
			return;
		}

		renderer.setPixelRatio(
			Math.min(window.devicePixelRatio || 1, container.clientWidth < 768 ? 1 : 1.25),
		);
		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.toneMapping = THREE.ACESFilmicToneMapping;
		renderer.toneMappingExposure = 1.06;
		const dom = renderer.domElement;
		container.appendChild(dom);

		const isDarkMode = () => document.documentElement.classList.contains("dark");
		let isDark = isDarkMode();

		const splineLut = buildSplineLut();
		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
		const studioLight = createGalleryStudioLight(renderer, scene);
		const introCars = createGalleryIntroCars(scene, camera);
		const ribbon = createRibbonCards(scene, renderer, currentItems, splineLut, isDark);
		const pointer = createGalleryPointerController({
			dom,
			camera,
			ribbon,
			scrollProgressRef,
			manualOffsetRef,
			onSelectCardRef,
			onHoverCardRef,
		});

		const resize = () => {
			const width = container.clientWidth;
			const height = container.clientHeight;
			if (!width || !height) return;
			renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1 : 1.25));
			renderer.setSize(width, height, false);
			dom.style.width = "100%";
			dom.style.height = "100%";
			camera.aspect = width / height;
			camera.position.z = width < 420 ? 22.5 : width < 640 ? 19.5 : width < 1024 ? 16.5 : 14.0;
			camera.lookAt(0, 0, 0);
			camera.updateProjectionMatrix();
			introCars.resize();
		};
		resize();

		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(container);

		const darkObserver = new MutationObserver(() => {
			isDark = isDarkMode();
		});
		darkObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["class"],
		});

		let rafId = 0;
		let contextLostTimer = 0;
		let isInViewport = false;
		let contextLost = false;
		let clearedEmptyFrame = false;
		let smoothP = scrollProgressRef.current;
		let smoothManual = 0;
		let lastTime = 0;

		const canRun = () => isInViewport && !contextLost && !document.hidden;

		const animate = (now: number) => {
			rafId = 0;
			if (!canRun()) {
				lastTime = 0;
				return;
			}
			rafId = window.requestAnimationFrame(animate);
			if (lastTime === 0) lastTime = now;
			const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
			lastTime = now;

			pointer.stepInertia(dt);
			smoothP = THREE.MathUtils.lerp(smoothP, scrollProgressRef.current, 1 - Math.exp(-dt * 9));
			smoothManual = THREE.MathUtils.lerp(
				smoothManual,
				manualOffsetRef.current,
				1 - Math.exp(-dt * 7),
			);

			const isMarqueeOnly = smoothP >= GALLERY_PHASES.ribbonEnd + 0.01;
			if (isMarqueeOnly) {
				if (!clearedEmptyFrame) {
					introCars.update(smoothP, dt, now * 0.001, isDark);
					ribbon.update({ smoothP, smoothManual, dt, darkVal: isDark ? 1 : 0, hoveredSlot: -1 });
					pointer.updateHover(false);
					renderer.render(scene, camera);
					clearedEmptyFrame = true;
				}
				return;
			}
			clearedEmptyFrame = false;

			studioLight.update(isDark);
			introCars.update(smoothP, dt, now * 0.001, isDark);

			if (smoothP < GALLERY_PHASES.ribbonStart) {
				manualOffsetRef.current = THREE.MathUtils.lerp(
					manualOffsetRef.current,
					0,
					1 - Math.exp(-dt * 10),
				);
			}

			const isRibbonPhase =
				smoothP >= GALLERY_PHASES.ribbonStart && smoothP < GALLERY_PHASES.ribbonEnd + 0.01;

			ribbon.update({
				smoothP,
				smoothManual,
				dt,
				darkVal: isDark ? 1 : 0,
				hoveredSlot: pointer.getHoveredSlot(),
			});
			pointer.updateHover(isRibbonPhase);
			renderer.render(scene, camera);
		};

		const restartLoop = () => {
			if (!rafId && canRun()) {
				lastTime = 0;
				rafId = window.requestAnimationFrame(animate);
			}
		};

		const onContextLost = (e: Event) => {
			e.preventDefault();
			contextLost = true;
			window.clearTimeout(contextLostTimer);
			contextLostTimer = window.setTimeout(() => {
				if (contextLost) onWebGLUnavailableRef.current?.();
			}, 2500);
		};
		const onContextRestored = () => {
			window.clearTimeout(contextLostTimer);
			contextLost = false;
			restartLoop();
		};
		dom.addEventListener("webglcontextlost", onContextLost);
		dom.addEventListener("webglcontextrestored", onContextRestored);

		const intersectionObserver = new IntersectionObserver(
			([entry]) => {
				isInViewport = entry?.isIntersecting ?? false;
				restartLoop();
			},
			{ rootMargin: "0px", threshold: 0 },
		);
		intersectionObserver.observe(container);
		document.addEventListener("visibilitychange", restartLoop);

		return () => {
			window.cancelAnimationFrame(rafId);
			window.clearTimeout(contextLostTimer);
			darkObserver.disconnect();
			intersectionObserver.disconnect();
			document.removeEventListener("visibilitychange", restartLoop);
			dom.removeEventListener("webglcontextlost", onContextLost);
			dom.removeEventListener("webglcontextrestored", onContextRestored);
			resizeObserver.disconnect();
			pointer.dispose();
			introCars.dispose();
			studioLight.dispose();
			ribbon.dispose();
			renderer.dispose();
			if (dom.parentNode === container) container.removeChild(dom);
		};
	}, [itemsKey, scrollProgressRef, manualOffsetRef, shouldMount]);

	return <div ref={containerRef} className="absolute inset-0 h-full w-full select-none" />;
}
