import * as THREE from "three";
import {
	MOTION_CONFIG,
	resolveActiveStep,
	STEPS_CONTENT,
	stationFocusProgress,
	WORLD_Y,
} from "../steps-config";
import { DioramaCameraRig, type ProjectedLabel } from "./camera-rig";
import {
	attachRealisticSedan,
	createModularCar,
	loadRealisticSedanTemplate,
	updateCarRig,
} from "./car-factory";
import { buildDioramaWorld } from "./diorama-road";
import { DisposableTracker } from "./disposal";
import { buildExamStation } from "./station-exam";
import { buildPracticeStation } from "./station-practice";
import { buildRegisterStation } from "./station-register";
import { buildTheoryStation } from "./station-theory";
import { createStudioEnvironment } from "./studio-env";

export interface StepsSceneCallbacks {
	getScrollProgress: () => number;
	onActiveStepChange?: (stepIndex: number) => void;
	onFrameHudUpdate?: (smoothProgress: number, projectedLabels: ProjectedLabel[]) => void;
	onReady?: () => void;
	onError?: (err: unknown) => void;
}

export class StepsSceneController {
	private tracker = new DisposableTracker();
	private container: HTMLElement;
	private renderer: THREE.WebGLRenderer;
	private scene: THREE.Scene;
	private camera: THREE.PerspectiveCamera;
	private resizeEnv: (w: number, h: number) => void;
	private rebuildPmremEnv: () => void;
	private disposeEnv: () => void;
	private cameraRig = new DioramaCameraRig();

	private callbacks: StepsSceneCallbacks;
	private resizeObserver: ResizeObserver;
	private intersectionObserver: IntersectionObserver;
	private rafId = 0;
	private contextLostTimer = 0;
	private disposed = false;
	private isVisible = true;
	private contextLost = false;
	private firstRenderDone = false;
	private containerRect = { left: 0, top: 0, width: 1280, height: 720 };
	private pointerX = 0;
	private pointerY = 0;
	private smoothPtrX = 0;
	private smoothPtrY = 0;
	private smoothScrollP = 0;
	private lastEmittedStep = -99;
	private viewportW = 1280;
	private viewportH = 720;

	constructor(container: HTMLElement, callbacks: StepsSceneCallbacks) {
		this.container = container;
		this.callbacks = callbacks;
		this.viewportW = Math.max(container.clientWidth, 1);
		this.viewportH = Math.max(container.clientHeight, 1);

		const env = createStudioEnvironment(container, this.tracker);
		this.renderer = env.renderer;
		this.scene = env.scene;
		this.camera = env.camera;
		this.resizeEnv = env.resize;
		this.rebuildPmremEnv = env.rebuildPmremEnv;
		this.disposeEnv = env.disposeEnv;
		this.syncContainerRect();

		this.renderer.domElement.addEventListener("webglcontextlost", this.handleContextLost, false);
		this.renderer.domElement.addEventListener(
			"webglcontextrestored",
			this.handleContextRestored,
			false,
		);

		const world = buildDioramaWorld(this.scene, this.tracker);
		const registerStation = buildRegisterStation(this.scene, this.tracker);
		const theoryStation = buildTheoryStation(this.scene, this.tracker);
		const practiceStation = buildPracticeStation(this.scene, this.tracker);
		const examStation = buildExamStation(this.scene, this.tracker);

		// Ambient highway cruiser.
		const highwayCar = createModularCar(
			{ bodyColor: 0xffffff, hasRoofSign: true, hasLivery: true, scale: 0.86 },
			this.tracker,
		);
		this.scene.add(highwayCar.root);

		const allCars = [
			highwayCar,
			...registerStation.cars,
			...theoryStation.cars,
			...practiceStation.cars,
			...examStation.cars,
		];

		void loadRealisticSedanTemplate(this.tracker)
			.then((template) => {
				if (this.disposed) {
					this.tracker.disposeAll();
					return;
				}
				for (const car of allCars) {
					attachRealisticSedan(car, template, this.tracker);
				}
				this.renderer.shadowMap.needsUpdate = true;
			})
			.catch(() => {
				// Gracefully keep lightweight fallback cars if GLB fails to load
			});

		const highwayLength = world.highwayCurve.getLength();
		const upVec = new THREE.Vector3(0, 1, 0);
		const rightVec = new THREE.Vector3();
		const carPt = new THREE.Vector3();
		const carTang = new THREE.Vector3();
		const nextTang = new THREE.Vector3();
		let prevRoadT = 0.04;

		this.resizeObserver = new ResizeObserver(() => {
			this.viewportW = Math.max(this.container.clientWidth, 1);
			this.viewportH = Math.max(this.container.clientHeight, 1);
			this.resizeEnv(this.viewportW, this.viewportH);
			this.syncContainerRect();
		});
		this.resizeObserver.observe(container);

		this.restartLoop = () => {
			if (this.disposed || this.rafId || !canRun()) return;
			lastNow = performance.now();
			this.rafId = window.requestAnimationFrame(tick);
		};
		this.intersectionObserver = new IntersectionObserver(
			(entries) => {
				this.isVisible = entries[0]?.isIntersecting ?? false;
				this.restartLoop();
			},
			{ rootMargin: "0px", threshold: 0 },
		);
		this.intersectionObserver.observe(container);
		document.addEventListener("visibilitychange", this.restartLoop);

		window.addEventListener("pointermove", this.handlePointerMove, { passive: true });

		const anchors = STEPS_CONTENT.map((s) => s.labelAnchor);
		let lastNow = performance.now();
		let shadowAccum = 0;

		const canRun = () => this.isVisible && !this.contextLost && !document.hidden;
		const tick = (now: number) => {
			this.rafId = 0;
			if (this.disposed) return;
			if (!canRun()) {
				lastNow = now;
				return;
			}
			this.rafId = window.requestAnimationFrame(tick);

			if (!this.firstRenderDone) {
				this.firstRenderDone = true;
				this.tracker.markAllTexturesDirty();
			}

			const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
			lastNow = now;
			const elapsed = now * 0.001;

			const targetP = this.callbacks.getScrollProgress();
			this.smoothScrollP +=
				(targetP - this.smoothScrollP) * (1 - Math.exp(-dt * MOTION_CONFIG.scrollDamping));

			const activeStep = resolveActiveStep(this.smoothScrollP);
			if (activeStep !== this.lastEmittedStep) {
				this.lastEmittedStep = activeStep;
				this.callbacks.onActiveStepChange?.(activeStep);
			}

			this.smoothPtrX += (this.pointerX - this.smoothPtrX) * (1 - Math.exp(-dt * 5));
			this.smoothPtrY += (this.pointerY - this.smoothPtrY) * (1 - Math.exp(-dt * 5));

			this.cameraRig.update(
				this.camera,
				this.smoothScrollP,
				this.smoothPtrX,
				this.smoothPtrY,
				dt,
				this.viewportW,
			);

			// Update all 4 stations with their localized focus progress (0..1)
			const w0 = STEPS_CONTENT[0]?.window ?? [0.14, 0.34];
			const w1 = STEPS_CONTENT[1]?.window ?? [0.38, 0.58];
			const w2 = STEPS_CONTENT[2]?.window ?? [0.62, 0.82];
			const w3 = STEPS_CONTENT[3]?.window ?? [0.85, 1.0];
			const f0 = stationFocusProgress(this.smoothScrollP, w0[0], w0[1]);
			const f1 = stationFocusProgress(this.smoothScrollP, w1[0], w1[1]);
			const f2 = stationFocusProgress(this.smoothScrollP, w2[0], w2[1]);
			const f3 = stationFocusProgress(this.smoothScrollP, w3[0], w3[1]);

			registerStation.update(elapsed, dt, f0);
			theoryStation.update(elapsed, dt, f1);
			practiceStation.update(elapsed, dt, f2);
			examStation.update(elapsed, dt, f3);

			// Advance ambient cruiser along right lane.
			const roadT = (elapsed * 0.024 + this.smoothScrollP * 0.48) % 1;
			let deltaT = roadT - prevRoadT;
			if (deltaT < -0.5) deltaT += 1;
			if (deltaT > 0.5) deltaT -= 1;
			prevRoadT = roadT;

			world.highwayCurve.getPointAt(roadT, carPt);
			world.highwayCurve.getTangentAt(roadT, carTang).normalize();
			world.highwayCurve.getTangentAt((roadT + 0.018) % 1, nextTang).normalize();
			rightVec.crossVectors(carTang, upVec).normalize();
			const turnCross = carTang.x * nextTang.z - carTang.z * nextTang.x;

			highwayCar.root.position.set(
				carPt.x + rightVec.x * 0.52,
				WORLD_Y.roadSurface,
				carPt.z + rightVec.z * 0.52,
			);
			highwayCar.root.rotation.y = Math.atan2(carTang.x, carTang.z);
			updateCarRig(highwayCar, deltaT * highwayLength, -turnCross * 3.4, 0.1, dt);

			shadowAccum += dt;
			if (shadowAccum >= 0.06) {
				shadowAccum = 0;
				this.renderer.shadowMap.needsUpdate = true;
			}

			this.renderer.render(this.scene, this.camera);

			const projected = this.cameraRig.projectAnchors(
				this.camera,
				anchors,
				this.viewportW,
				this.viewportH,
			);
			this.callbacks.onFrameHudUpdate?.(this.smoothScrollP, projected);
		};

		this.rafId = window.requestAnimationFrame(tick);
		callbacks.onReady?.();
	}

	private syncContainerRect(): void {
		const rect = this.container.getBoundingClientRect();
		this.containerRect.left = rect.left;
		this.containerRect.top = rect.top;
		this.containerRect.width = Math.max(1, rect.width);
		this.containerRect.height = Math.max(1, rect.height);
	}

	private handleContextLost = (e: Event) => {
		e.preventDefault();
		this.contextLost = true;
		window.clearTimeout(this.contextLostTimer);
		this.contextLostTimer = window.setTimeout(() => {
			if (!this.disposed && this.contextLost) {
				this.callbacks.onError?.(new Error("WebGL context lost"));
			}
		}, 2500);
	};

	private handleContextRestored = () => {
		window.clearTimeout(this.contextLostTimer);
		this.contextLost = false;
		this.rebuildPmremEnv();
		this.tracker.markAllTexturesDirty();
		this.restartLoop();
	};

	private restartLoop: () => void = () => {};

	private handlePointerMove = (e: PointerEvent) => {
		if (e.pointerType === "touch" || !this.isVisible) return;
		const { left, top, width, height } = this.containerRect;
		this.pointerX = THREE.MathUtils.clamp(((e.clientX - left) / width) * 2 - 1, -1, 1);
		this.pointerY = THREE.MathUtils.clamp(-(((e.clientY - top) / height) * 2 - 1), -1, 1);
	};

	dispose(): void {
		if (this.disposed) return;
		this.disposed = true;
		window.cancelAnimationFrame(this.rafId);
		window.clearTimeout(this.contextLostTimer);
		document.removeEventListener("visibilitychange", this.restartLoop);
		window.removeEventListener("pointermove", this.handlePointerMove);
		this.renderer.domElement.removeEventListener("webglcontextlost", this.handleContextLost);
		this.renderer.domElement.removeEventListener(
			"webglcontextrestored",
			this.handleContextRestored,
		);
		this.resizeObserver.disconnect();
		this.intersectionObserver.disconnect();
		this.disposeEnv();
		this.tracker.disposeAll(this.scene);
		this.renderer.dispose();
		if (this.renderer.domElement.parentNode === this.container) {
			this.container.removeChild(this.renderer.domElement);
		}
	}
}
