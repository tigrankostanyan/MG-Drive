import * as THREE from "three";
import { CAMERA_WAYPOINTS, MOTION_CONFIG, type Vec3Tuple } from "../steps-config";

export interface ProjectedLabel {
	x: number;
	y: number;
	visible: boolean;
}

export class DioramaCameraRig {
	private currentPos = new THREE.Vector3(...(CAMERA_WAYPOINTS[0]?.position ?? [0.5, 22.5, 29.5]));
	private currentLook = new THREE.Vector3(...(CAMERA_WAYPOINTS[0]?.lookAt ?? [0.2, 0.5, -1.0]));
	private currentBank = 0;
	private initialized = false;

	private desiredPos = new THREE.Vector3();
	private desiredLook = new THREE.Vector3();
	private rightAxis = new THREE.Vector3();
	private upAxis = new THREE.Vector3(0, 1, 0);
	private projVec = new THREE.Vector3();
	private segStartPos = new THREE.Vector3();
	private segEndPos = new THREE.Vector3();
	private segStartLook = new THREE.Vector3();
	private segEndLook = new THREE.Vector3();
	private mobileOffset = new THREE.Vector3();
	private projectedCache: ProjectedLabel[] = [];

	private sampleAt(t: number): number {
		const count = CAMERA_WAYPOINTS.length;
		if (count === 0) return 0;

		const first = CAMERA_WAYPOINTS[0];
		const last = CAMERA_WAYPOINTS[count - 1];
		if (!first || !last) return 0;

		if (t <= first.t) {
			this.desiredPos.set(...first.position);
			this.desiredLook.set(...first.lookAt);
			return first.bankRad;
		}
		if (t >= last.t) {
			this.desiredPos.set(...last.position);
			this.desiredLook.set(...last.lookAt);
			return last.bankRad;
		}

		for (let i = 0; i < count - 1; i++) {
			const a = CAMERA_WAYPOINTS[i];
			const b = CAMERA_WAYPOINTS[i + 1];
			if (!a || !b) continue;
			if (t >= a.t && t <= b.t) {
				const u = THREE.MathUtils.clamp((t - a.t) / Math.max(0.0001, b.t - a.t), 0, 1);
				// Smootherstep for zero-velocity plateau transitions.
				const s = u * u * u * (u * (u * 6 - 15) + 10);

				this.segStartPos.set(...a.position);
				this.segEndPos.set(...b.position);
				this.desiredPos.lerpVectors(this.segStartPos, this.segEndPos, s);

				this.segStartLook.set(...a.lookAt);
				this.segEndLook.set(...b.lookAt);
				this.desiredLook.lerpVectors(this.segStartLook, this.segEndLook, s);

				return THREE.MathUtils.lerp(a.bankRad, b.bankRad, s);
			}
		}

		this.desiredPos.set(...last.position);
		this.desiredLook.set(...last.lookAt);
		return last.bankRad;
	}

	update(
		camera: THREE.PerspectiveCamera,
		scrollP: number,
		pointerX: number,
		pointerY: number,
		dt: number,
		viewportWidth: number,
	): void {
		const t = THREE.MathUtils.clamp(scrollP, 0, 1);
		const targetBank = this.sampleAt(t);

		// Pull back camera on narrow screens.
		const mobilePull =
			viewportWidth < 480 ? 1.32 : viewportWidth < 768 ? 1.2 : viewportWidth < 1024 ? 1.08 : 1.0;
		if (mobilePull > 1.0) {
			this.mobileOffset.subVectors(this.desiredPos, this.desiredLook).multiplyScalar(mobilePull);
			this.desiredPos.copy(this.desiredLook).add(this.mobileOffset);
		}

		// Keep parallax gentle when zoomed into readable station displays
		const isOverview = t < 0.12;
		const parallax = isOverview ? MOTION_CONFIG.parallaxAmount : 0.12;
		this.rightAxis.subVectors(this.desiredLook, this.desiredPos).cross(this.upAxis).normalize();
		this.desiredPos.addScaledVector(this.rightAxis, pointerX * parallax);
		this.desiredPos.y += pointerY * parallax * 0.45;

		if (!this.initialized) {
			this.currentPos.copy(this.desiredPos);
			this.currentLook.copy(this.desiredLook);
			this.currentBank = targetBank;
			this.initialized = true;
		} else {
			const alpha = 1 - Math.exp(-dt * MOTION_CONFIG.scrollDamping);
			this.currentPos.lerp(this.desiredPos, alpha);
			this.currentLook.lerp(this.desiredLook, alpha);
			this.currentBank = THREE.MathUtils.lerp(this.currentBank, targetBank, alpha);
		}

		camera.position.copy(this.currentPos);
		camera.lookAt(this.currentLook);
		if (Math.abs(this.currentBank) > 0.0001) {
			camera.rotateZ(this.currentBank);
		}
		camera.updateMatrixWorld();
	}

	projectAnchors(
		camera: THREE.PerspectiveCamera,
		anchors: Vec3Tuple[],
		width: number,
		height: number,
	): ProjectedLabel[] {
		while (this.projectedCache.length < anchors.length) {
			this.projectedCache.push({ x: 0, y: 0, visible: false });
		}
		this.projectedCache.length = anchors.length;
		for (let i = 0; i < anchors.length; i++) {
			const anchor = anchors[i];
			const slot = this.projectedCache[i];
			if (!anchor || !slot) continue;
			this.projVec.set(anchor[0], anchor[1], anchor[2]).project(camera);
			slot.visible =
				this.projVec.z >= -1 &&
				this.projVec.z <= 1 &&
				this.projVec.x >= -1.05 &&
				this.projVec.x <= 1.05 &&
				this.projVec.y >= -1.05 &&
				this.projVec.y <= 1.05;
			slot.x = (this.projVec.x * 0.5 + 0.5) * width;
			slot.y = (-this.projVec.y * 0.5 + 0.5) * height;
		}
		return this.projectedCache;
	}
}
