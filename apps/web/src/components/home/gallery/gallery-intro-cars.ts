import * as THREE from "three";
import { applyPaint, loadCarModel } from "../hero/scene/car-rig";
import type { CarModelHandles } from "../hero/scene/types";
import { clamp01, easeOutCubic, GALLERY_PHASES, smoothstep } from "./gallery-config";

export interface GalleryIntroCars {
	update: (smoothP: number, dt: number, elapsed: number, isDark: boolean) => void;
	resize: () => void;
	dispose: () => void;
}

const CAR_LENGTH = 4.65;
const CAR_HALF_LEN = CAR_LENGTH * 0.5;
const CAR_Z = 3.2;
const NOSE_GAP = 0.35;
const YAW_IN = 0.085;
const LEFT_YAW = Math.PI / 2 - YAW_IN;
const RIGHT_YAW = -Math.PI / 2 + YAW_IN;
const PAIR_WIDTH = 2 * (CAR_LENGTH + NOSE_GAP * 0.5);

interface CarSlot {
	car: CarModelHandles;
	yaw: number;
	dir: -1 | 1;
}

export function createGalleryIntroCars(
	scene: THREE.Scene,
	camera: THREE.PerspectiveCamera,
): GalleryIntroCars {
	const carsGroup = new THREE.Group();
	scene.add(carsGroup);

	let slots: CarSlot[] = [];
	let disposed = false;
	let introFade = 0;
	let prevRevDist = 0;
	let smoothPitch = 0;
	let scale = 1;
	let carY = -0.82;
	let exitDist = 10;
	let startAbsX = 0;
	let startZ = CAR_Z;
	let lastMatrixRev = Number.NaN;
	let lastMatrixScale = Number.NaN;
	let lastMatrixPitch = Number.NaN;

	const computeLayout = () => {
		const halfFovTan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
		const visHalfW = Math.max(2, (camera.position.z - CAR_Z) * halfFovTan * camera.aspect);
		const farVisHalfW = Math.max(
			2,
			(camera.position.z - (CAR_Z - 1.5)) * halfFovTan * camera.aspect,
		);
		const fillRatio = camera.aspect < 0.9 ? 1.96 : 2.02;
		scale = Math.min(2.0, (visHalfW * fillRatio) / PAIR_WIDTH);
		carY = -0.78 * scale;
		exitDist = farVisHalfW + 1.15 * scale;
		startAbsX = (NOSE_GAP * 0.5 + Math.sin(LEFT_YAW) * CAR_HALF_LEN) * scale;
		startZ = CAR_Z - Math.cos(LEFT_YAW) * CAR_HALF_LEN * scale;
	};

	computeLayout();

	void Promise.all([loadCarModel(), loadCarModel()])
		.then(([left, right]) => {
			if (disposed) {
				left.dispose();
				right.dispose();
				return;
			}
			applyPaint(left.paintMats, "pearl");
			applyPaint(right.paintMats, "blue");
			left.pivotGroup.rotation.y = LEFT_YAW;
			right.pivotGroup.rotation.y = RIGHT_YAW;
			slots = [
				{ car: left, yaw: LEFT_YAW, dir: -1 },
				{ car: right, yaw: RIGHT_YAW, dir: 1 },
			];
			carsGroup.add(left.pivotGroup, right.pivotGroup);
			computeLayout();
		})
		.catch(() => {});

	const update = (smoothP: number, dt: number, elapsed: number, isDark: boolean) => {
		if (slots.length === 0) return;
		if (smoothP >= GALLERY_PHASES.carsHide) {
			carsGroup.visible = false;
			return;
		}
		carsGroup.visible = true;
		introFade = Math.min(1, introFade + dt * 4.5);

		const rawT = clamp01(smoothP / GALLERY_PHASES.carsEnd);
		const eased = 0.32 * rawT + 0.68 * (rawT * rawT * (3 - 2 * rawT));
		const revDist = eased * exitDist;
		const revVel = (revDist - prevRevDist) / Math.max(dt, 0.001);
		prevRevDist = revDist;

		const targetPitch = -THREE.MathUtils.clamp(revVel * 0.004, -0.022, 0.022);
		smoothPitch = THREE.MathUtils.lerp(smoothPitch, targetPitch, 1 - Math.exp(-dt * 12));

		const curScale = scale * (0.97 + 0.03 * easeOutCubic(introFade));
		const headIntensity =
			(0.9 + 0.25 * Math.sin(elapsed * 2.2)) * (1 - rawT * 0.35) * (isDark ? 1.35 : 1.0);
		const isReversing = rawT > 0.01 && rawT < 0.98;
		const tailIntensity = isReversing ? (isDark ? 2.4 : 1.9) : isDark ? 0.8 : 0.45;
		const shadowOpacity = (isDark ? 0.65 : 0.85) * (1 - smoothstep(0.75, 1.0, rawT));

		const matrixDirty =
			Number.isNaN(lastMatrixRev) ||
			Number.isNaN(lastMatrixScale) ||
			Number.isNaN(lastMatrixPitch) ||
			Math.abs(revDist - lastMatrixRev) > 1e-4 ||
			Math.abs(curScale - lastMatrixScale) > 1e-4 ||
			Math.abs(smoothPitch - lastMatrixPitch) > 1e-4;

		for (const { car, yaw, dir } of slots) {
			if (matrixDirty) {
				car.pivotGroup.position.set(
					dir * startAbsX - Math.sin(yaw) * revDist,
					carY,
					startZ - Math.cos(yaw) * revDist,
				);
				car.pivotGroup.scale.setScalar(curScale);
				car.carGroup.rotation.x = smoothPitch;
				car.pivotGroup.updateMatrixWorld(true);
				car.carInvMatrixUniform.value.copy(car.carGroup.matrixWorld).invert();

				const wheelAngle = -(revDist / Math.max(curScale, 0.1)) / Math.max(car.wheelRadius, 0.25);
				for (const axle of car.wheelAxles) axle.rotation.x = wheelAngle;
			}
			for (const m of car.headlightMats) m.emissiveIntensity = headIntensity;
			for (const m of car.taillightMats) m.emissiveIntensity = tailIntensity;
			car.shadowMat.opacity = shadowOpacity;
		}
		if (matrixDirty) {
			lastMatrixRev = revDist;
			lastMatrixScale = curScale;
			lastMatrixPitch = smoothPitch;
		}
	};

	const dispose = () => {
		disposed = true;
		scene.remove(carsGroup);
		for (const slot of slots) slot.car.dispose();
		slots = [];
	};

	return {
		update,
		resize: () => {
			computeLayout();
			lastMatrixScale = Number.NaN;
		},
		dispose,
	};
}
