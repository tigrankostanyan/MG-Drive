import * as THREE from "three";
import { applyPaint, loadCarModel } from "./car-rig";
import { createDrivingSchoolDiorama, type DioramaHandles } from "./diorama";
import { createStudioRig, type StudioRig } from "./studio-setup";
import { clamp01, clampProgress, evaluateSceneTimeline } from "./timeline";
import type { CarModelHandles, PaintVariant } from "./types";

export interface ControllerCallbacks {
	onReady?: () => void;
	onError?: (err: unknown) => void;
	onScrollUpdate?: (progress: number) => void;
}

export class HeroSceneController {
	private studio: StudioRig;
	private diorama: DioramaHandles;
	private car: CarModelHandles | null = null;
	private pendingPaint: PaintVariant = "pearl";
	private rafId = 0;
	private disposed = false;
	private visible = true;
	private contextLost = false;
	private contextLostTimer = 0;
	private lastTime = 0;
	private elapsed = 0;

	private targetScroll = 0;
	private smoothScroll = 0;
	private lastReportedScroll = -1;

	private px = 0;
	private py = 0;
	private spx = 0;
	private spy = 0;

	private prevDriveZ = 0;
	private lastCarMatrixDriveZ = Number.NaN;
	private lastCarMatrixPitch = Number.NaN;
	private lastShadowDriveZ = 0;
	private wheelAngle = 0;

	private lastViewW = 0;
	private lastViewH = 0;
	private lastPanX = Number.NaN;
	private lastPanY = Number.NaN;

	private target = new THREE.Vector3();
	private viewW = 1;
	private viewH = 1;
	private resizeObs: ResizeObserver;
	private intersectObs: IntersectionObserver;
	private reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	private timelineState = {} as ReturnType<typeof evaluateSceneTimeline>;

	constructor(
		container: HTMLElement,
		private callbacks: ControllerCallbacks = {},
		initialProgress = 0,
	) {
		this.targetScroll = clampProgress(initialProgress);
		this.smoothScroll = this.targetScroll;

		// Kick off Draco GLB decode in parallel with WebGL/PMREM/diorama creation.
		const carPromise = loadCarModel();

		this.studio = createStudioRig(container);
		this.diorama = createDrivingSchoolDiorama();
		this.studio.scene.add(this.diorama.group);

		this.viewW = Math.max(container.clientWidth, 1);
		this.viewH = Math.max(container.clientHeight, 1);

		this.resizeObs = new ResizeObserver((entries) => {
			const e = entries[0];
			if (!e) return;
			this.viewW = Math.max(e.contentRect.width, 1);
			this.viewH = Math.max(e.contentRect.height, 1);
			this.studio.resize(this.viewW, this.viewH);
			this.requestFrame();
		});
		this.resizeObs.observe(container);

		this.intersectObs = new IntersectionObserver(
			(entries) => {
				this.visible = entries[0]?.isIntersecting ?? true;
				if (this.visible && !document.hidden) this.requestFrame();
			},
			{ threshold: 0.01 },
		);
		this.intersectObs.observe(container);

		window.addEventListener("pointermove", this.onPointer, { passive: true });
		document.addEventListener("visibilitychange", this.onVisibility);
		this.studio.renderer.domElement.addEventListener("webglcontextlost", this.onContextLost);
		this.studio.renderer.domElement.addEventListener(
			"webglcontextrestored",
			this.onContextRestored,
		);

		// Render the coastal boulevard on frame 0 immediately while the GLB decodes.
		this.studio.invalidateShadow();
		this.frame(0);
		this.requestFrame();
		void this.loadCar(carPromise);
	}

	private async loadCar(carPromise: Promise<CarModelHandles>): Promise<void> {
		try {
			const car = await carPromise;
			if (this.disposed) {
				car.dispose();
				return;
			}
			this.car = car;
			applyPaint(car.paintMats, this.pendingPaint);
			this.studio.scene.add(car.pivotGroup);
			this.lastCarMatrixDriveZ = Number.NaN;
			this.studio.invalidateShadow();
			this.frame(0);
			this.callbacks.onReady?.();
			this.requestFrame();
		} catch (err) {
			if (!this.disposed) this.callbacks.onError?.(err);
		}
	}

	private onVisibility = (): void => {
		if (document.hidden) {
			cancelAnimationFrame(this.rafId);
			this.rafId = 0;
		} else if (this.visible && !this.contextLost) {
			this.requestFrame();
		}
	};

	private onContextLost = (e: Event): void => {
		e.preventDefault();
		this.contextLost = true;
		cancelAnimationFrame(this.rafId);
		this.rafId = 0;
		window.clearTimeout(this.contextLostTimer);
		this.contextLostTimer = window.setTimeout(() => {
			if (!this.disposed && this.contextLost) {
				this.callbacks.onError?.(new Error("WebGL context lost"));
			}
		}, 2500);
	};

	private onContextRestored = (): void => {
		window.clearTimeout(this.contextLostTimer);
		this.contextLost = false;
		if (!this.disposed && this.visible && !document.hidden) {
			this.studio.invalidateShadow();
			this.requestFrame();
		}
	};

	private onPointer = (e: PointerEvent): void => {
		if (e.pointerType === "touch" || this.reducedMotion || !this.visible) return;
		this.px = (e.clientX / window.innerWidth - 0.5) * 2;
		this.py = (e.clientY / window.innerHeight - 0.5) * 2;
		this.requestFrame();
	};

	setScrollProgress(p: number): void {
		const v = clampProgress(p);
		if (Math.abs(v - this.targetScroll) > 0.0001) {
			this.targetScroll = v;
			this.requestFrame();
		}
	}

	setPaintVariant(v: PaintVariant): void {
		this.pendingPaint = v;
		if (!this.car) return;
		applyPaint(this.car.paintMats, v);
		this.requestFrame();
	}

	private requestFrame(): void {
		if (this.disposed || this.contextLost || !this.visible || document.hidden || this.rafId) return;
		this.lastTime = 0;
		this.rafId = requestAnimationFrame(this.tick);
	}

	private slowFrames = 0;
	private fastFrames = 0;
	private quality = 1;

	/** Adaptive resolution: drop pixel ratio when frames are slow, restore when fast. */
	private adapt(rawDt: number): void {
		if (rawDt > 0.026) {
			this.fastFrames = 0;
			if (++this.slowFrames >= 8 && this.quality > 0.6) {
				this.quality = this.studio.setQuality(this.quality - 0.15);
				this.slowFrames = 0;
			}
		} else if (rawDt < 0.019) {
			this.slowFrames = 0;
			if (++this.fastFrames >= 240 && this.quality < 1) {
				this.quality = this.studio.setQuality(this.quality + 0.1);
				this.fastFrames = 0;
			}
		}
	}

	private tick = (now: number): void => {
		this.rafId = 0;
		if (this.disposed || !this.visible || document.hidden) return;
		// Anchor lastTime on rAF clock to prevent negative dt.
		if (this.lastTime === 0) {
			this.lastTime = now;
		}
		const idle =
			Math.abs(this.targetScroll - this.smoothScroll) < 0.0003 &&
			Math.abs(this.px - this.spx) < 0.002 &&
			Math.abs(this.py - this.spy) < 0.002;
		// When nothing but the sea is animating, render at ~30fps to free the main thread.
		if (idle && now - this.lastTime > 0 && now - this.lastTime < 30) {
			this.rafId = requestAnimationFrame(this.tick);
			return;
		}
		const rawDt = Math.max(0, (now - this.lastTime) / 1000);
		if (!idle && rawDt > 0 && rawDt < 0.2) this.adapt(rawDt);
		const dt = Math.min(rawDt, 0.05);
		this.lastTime = now;
		this.elapsed += dt;
		const more = this.frame(dt);
		if (more) this.rafId = requestAnimationFrame(this.tick);
	};

	private frame(dt: number): boolean {
		const safeDt = Math.max(0, Math.min(dt, 0.05));
		const damp = this.reducedMotion || safeDt === 0 ? 1 : clamp01(1 - Math.exp(-9.5 * safeDt));
		this.smoothScroll = clampProgress(
			this.smoothScroll + (this.targetScroll - this.smoothScroll) * damp,
		);
		this.spx = Math.max(-1, Math.min(1, this.spx + (this.px - this.spx) * damp * 0.45));
		this.spy = Math.max(-1, Math.min(1, this.spy + (this.py - this.spy) * damp * 0.45));

		const p = this.smoothScroll;
		const state = evaluateSceneTimeline(p, this.timelineState);

		if (Math.abs(p - this.lastReportedScroll) > 0.0004 || dt === 0) {
			this.lastReportedScroll = p;
			this.callbacks.onScrollUpdate?.(p);
		}

		this.diorama.update(this.elapsed);

		const car = this.car;
		if (car) {
			for (const m of car.headlightMats) {
				m.emissiveIntensity = state.lightsIntensity * 2.3;
			}
			for (const m of car.taillightMats) {
				m.emissiveIntensity = state.lightsIntensity * 2.8;
			}

			if (
				state.driveZ !== this.lastCarMatrixDriveZ ||
				state.drivePitch !== this.lastCarMatrixPitch
			) {
				this.lastCarMatrixDriveZ = state.driveZ;
				this.lastCarMatrixPitch = state.drivePitch;
				car.pivotGroup.position.z = state.driveZ;
				car.carGroup.rotation.x = state.drivePitch;
				car.carGroup.updateMatrixWorld(true);
				car.carInvMatrixUniform.value.copy(car.carGroup.matrixWorld).invert();
			}

			const deltaZ = state.driveZ - this.prevDriveZ;
			this.prevDriveZ = state.driveZ;
			if (Math.abs(deltaZ) > 0.00001) {
				this.wheelAngle += deltaZ / Math.max(car.wheelRadius, 0.25);
				for (const axle of car.wheelAxles) {
					axle.rotation.x = this.wheelAngle;
				}
			}

			if (Math.abs(state.driveZ - this.lastShadowDriveZ) > 0.08) {
				this.lastShadowDriveZ = state.driveZ;
				this.studio.invalidateShadow();
			}
		}

		const rimAngle = state.theta - Math.PI * 0.65;
		this.studio.rimLight.position.set(Math.sin(rimAngle) * 12, 7.2, Math.cos(rimAngle) * 12);

		const w = Math.max(this.viewW, 1);
		const h = Math.max(this.viewH, 1);
		const aspect = w / h;
		const isCompact = w < 1024;
		const portraitBlend = clamp01((1.15 - aspect) / 0.65);
		const effectiveFov = state.fov + portraitBlend * 14;
		const radiusScale =
			portraitBlend > 0
				? Math.min(1.55, Math.max(1, 1.38 / Math.max(aspect, 0.48)))
				: Math.min(1.32, Math.max(1, 1.58 / aspect));
		const radius = state.radius * radiusScale;
		const theta = state.theta + this.spx * 0.03;
		const phi = Math.max(0.08, Math.min(Math.PI * 0.46, state.phi - this.spy * 0.015));
		const flat = radius * Math.cos(phi);

		this.target.set(state.targetX, state.targetY, state.targetZ);
		const cam = this.studio.camera;
		cam.position.set(
			state.targetX + Math.sin(theta) * flat,
			state.targetY + Math.sin(phi) * radius,
			state.targetZ + Math.cos(theta) * flat,
		);
		cam.lookAt(this.target);

		const effectivePanX = isCompact ? 0 : state.panX;
		const effectivePanY = state.panY + (isCompact ? 0.22 * state.copyOpacity : 0);

		if (
			cam.fov !== effectiveFov ||
			w !== this.lastViewW ||
			h !== this.lastViewH ||
			effectivePanX !== this.lastPanX ||
			effectivePanY !== this.lastPanY
		) {
			cam.fov = effectiveFov;
			cam.aspect = aspect;
			cam.setViewOffset(w, h, -effectivePanX * w, -effectivePanY * h, w, h);
			this.lastViewW = w;
			this.lastViewH = h;
			this.lastPanX = effectivePanX;
			this.lastPanY = effectivePanY;
		}

		this.studio.renderer.render(this.studio.scene, cam);

		if (!this.reducedMotion && this.visible) {
			return true;
		}
		const scrollSettled = Math.abs(this.targetScroll - this.smoothScroll) < 0.0003;
		const pointerSettled =
			Math.abs(this.px - this.spx) < 0.002 && Math.abs(this.py - this.spy) < 0.002;
		return !(scrollSettled && pointerSettled);
	}

	dispose(): void {
		this.disposed = true;
		cancelAnimationFrame(this.rafId);
		window.clearTimeout(this.contextLostTimer);
		this.resizeObs.disconnect();
		this.intersectObs.disconnect();
		window.removeEventListener("pointermove", this.onPointer);
		document.removeEventListener("visibilitychange", this.onVisibility);
		this.studio.renderer.domElement.removeEventListener("webglcontextlost", this.onContextLost);
		this.studio.renderer.domElement.removeEventListener(
			"webglcontextrestored",
			this.onContextRestored,
		);
		this.car?.dispose();
		this.diorama.dispose();
		this.studio.dispose();
	}
}
