import * as THREE from "three";
import type { DisposableTracker } from "./disposal";
import { buildPlaceholderBodyGeometry, createSedanPaintMaterial } from "./sedan-template-helpers";
import { BASE_SEDAN_LENGTH, type RealisticSedanTemplate } from "./sedan-template-loader";
import { createCarLiveryTexture, createContactShadowTexture } from "./textures-world";

export { loadRealisticSedanTemplate, type RealisticSedanTemplate } from "./sedan-template-loader";

export interface ModularCarOptions {
	bodyColor?: number;
	hasRoofSign?: boolean;
	hasLivery?: boolean;
	scale?: number;
}

export interface ModularCarRig {
	root: THREE.Group;
	bodyGroup: THREE.Group;
	visualGroup: THREE.Group;
	frontLeftSteer: THREE.Group;
	frontRightSteer: THREE.Group;
	wheelSpinPivots: THREE.Group[];
	wheelAxles: THREE.Group[];
	taillightMat: THREE.MeshStandardMaterial;
	carInvMatrixUniform: { value: THREE.Matrix4 };
	wheelRadius: number;
	visualScale: number;
	hasRealisticSedan: boolean;
	spinAngle: number;
	currentSteer: number;
	options: Required<ModularCarOptions>;
}

const DIORAMA_CAR_LENGTH = 2.35;

const carTextureCache = new WeakMap<
	DisposableTracker,
	{ shadowTex: THREE.CanvasTexture; liveryTex: THREE.CanvasTexture }
>();

function getSharedCarTextures(tracker: DisposableTracker) {
	let cached = carTextureCache.get(tracker);
	if (!cached) {
		cached = {
			shadowTex: createContactShadowTexture(tracker),
			liveryTex: createCarLiveryTexture(tracker),
		};
		carTextureCache.set(tracker, cached);
	}
	return cached;
}

export function attachRealisticSedan(
	car: ModularCarRig,
	template: RealisticSedanTemplate,
	tracker: DisposableTracker,
): void {
	if (car.hasRealisticSedan) return;

	for (const child of [...car.bodyGroup.children]) {
		car.bodyGroup.remove(child);
	}
	car.frontLeftSteer.visible = false;
	car.frontRightSteer.visible = false;
	for (const pivot of car.wheelSpinPivots) {
		pivot.visible = false;
	}

	const clone = template.normalizedScene.clone(true);
	const paintMat = createSedanPaintMaterial(
		template,
		car.carInvMatrixUniform,
		car.options,
		tracker,
	);

	const wheelAxles: THREE.Group[] = [];
	clone.traverse((obj) => {
		if (obj instanceof THREE.Group && obj.userData["isWheelAxle"]) {
			wheelAxles.push(obj);
		} else if (obj instanceof THREE.Mesh && obj.userData["isCarPaint"]) {
			const list = Array.isArray(obj.material) ? obj.material : [obj.material];
			obj.material = list.length > 1 ? list.map(() => paintMat) : paintMat;
		}
	});

	clone.add(template.frontPlateProto.clone(true));
	clone.add(template.rearPlateProto.clone(true));
	if (car.options.hasRoofSign) {
		clone.add(template.roofSignProto.clone(true));
	}

	const visualScale = DIORAMA_CAR_LENGTH / BASE_SEDAN_LENGTH;
	car.visualGroup.scale.setScalar(visualScale);
	car.visualGroup.add(clone);

	car.wheelAxles = wheelAxles;
	car.wheelRadius = template.wheelRadius;
	car.visualScale = visualScale;
	car.hasRealisticSedan = true;

	car.visualGroup.updateMatrixWorld(true);
	car.carInvMatrixUniform.value.copy(car.visualGroup.matrixWorld).invert();
}

export function createModularCar(
	options: ModularCarOptions,
	tracker: DisposableTracker,
): ModularCarRig {
	const resolvedOptions: Required<ModularCarOptions> = {
		bodyColor: options.bodyColor ?? 0xf8fafc,
		hasRoofSign: options.hasRoofSign ?? true,
		hasLivery: options.hasLivery ?? true,
		scale: options.scale ?? 1,
	};

	const { shadowTex, liveryTex } = getSharedCarTextures(tracker);

	const root = new THREE.Group();
	root.scale.setScalar(resolvedOptions.scale);

	const bodyGroup = new THREE.Group();
	root.add(bodyGroup);

	const visualGroup = new THREE.Group();
	root.add(visualGroup);

	const shadowGeo = tracker.trackGeo(new THREE.PlaneGeometry(1.42, 2.72));
	const shadowMat = tracker.trackMat(
		new THREE.MeshBasicMaterial({
			map: shadowTex,
			transparent: true,
			depthWrite: false,
		}),
	);
	const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
	shadowMesh.rotation.x = -Math.PI / 2;
	shadowMesh.position.y = 0.008;
	shadowMesh.renderOrder = 2;
	root.add(shadowMesh);

	const bodyGeo = buildPlaceholderBodyGeometry(tracker);
	const bodyMat = tracker.trackMat(
		new THREE.MeshPhysicalMaterial({
			color: resolvedOptions.bodyColor,
			roughness: 0.22,
			metalness: 0.08,
			clearcoat: 0.9,
		}),
	);
	const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
	bodyMesh.castShadow = true;
	bodyMesh.receiveShadow = true;
	bodyGroup.add(bodyMesh);

	const taillightMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			color: 0xef4444,
			emissive: 0xdc2626,
			emissiveIntensity: 0.75,
			roughness: 0.25,
		}),
	);

	if (resolvedOptions.hasLivery) {
		const liveryGeo = tracker.trackGeo(new THREE.PlaneGeometry(0.95, 0.26));
		const liveryMat = tracker.trackMat(
			new THREE.MeshStandardMaterial({ map: liveryTex, roughness: 0.35 }),
		);
		for (const side of [-1, 1]) {
			const decal = new THREE.Mesh(liveryGeo, liveryMat);
			decal.position.set(side * 0.495, 0.31, -0.05);
			decal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
			bodyGroup.add(decal);
		}
	}

	const wheelRadius = 0.175;
	const tireGeo = tracker.trackGeo(new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.12, 16));
	tireGeo.rotateZ(Math.PI / 2);
	const tireMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 }),
	);

	const frontLeftSteer = new THREE.Group();
	const frontRightSteer = new THREE.Group();
	const wheelSpinPivots: THREE.Group[] = [];

	const wheelConfigs: { x: number; z: number; steerGroup?: THREE.Group }[] = [
		{ x: -0.46, z: 0.66, steerGroup: frontLeftSteer },
		{ x: 0.46, z: 0.66, steerGroup: frontRightSteer },
		{ x: -0.46, z: -0.66 },
		{ x: 0.46, z: -0.66 },
	];

	for (const cfg of wheelConfigs) {
		const spinPivot = new THREE.Group();
		const tire = new THREE.Mesh(tireGeo, tireMat);
		spinPivot.add(tire);
		wheelSpinPivots.push(spinPivot);

		if (cfg.steerGroup) {
			cfg.steerGroup.position.set(cfg.x, wheelRadius, cfg.z);
			cfg.steerGroup.add(spinPivot);
			root.add(cfg.steerGroup);
		} else {
			spinPivot.position.set(cfg.x, wheelRadius, cfg.z);
			root.add(spinPivot);
		}
	}

	return {
		root,
		bodyGroup,
		visualGroup,
		frontLeftSteer,
		frontRightSteer,
		wheelSpinPivots,
		wheelAxles: [],
		taillightMat,
		carInvMatrixUniform: { value: new THREE.Matrix4() },
		wheelRadius,
		visualScale: 1,
		hasRealisticSedan: false,
		spinAngle: 0,
		currentSteer: 0,
		options: resolvedOptions,
	};
}

export function updateCarRig(
	car: ModularCarRig,
	distanceDelta: number,
	targetSteerRad: number,
	brakeIntensity: number,
	dt: number,
): void {
	const effectiveRadius = Math.max(0.08, car.wheelRadius * car.visualScale * car.options.scale);
	car.spinAngle += distanceDelta / effectiveRadius;

	if (car.hasRealisticSedan) {
		const isMoving = Math.abs(distanceDelta) > 0.00001;
		const clampedSteer = THREE.MathUtils.clamp(targetSteerRad, -0.52, 0.52);
		const prevSteer = car.currentSteer;
		const prevRoll = car.visualGroup.rotation.z;
		if (isMoving) {
			for (const axle of car.wheelAxles) {
				axle.rotation.x = car.spinAngle;
			}
		}
		car.currentSteer = THREE.MathUtils.lerp(car.currentSteer, clampedSteer, 1 - Math.exp(-dt * 10));
		car.visualGroup.rotation.z = THREE.MathUtils.lerp(
			car.visualGroup.rotation.z,
			-car.currentSteer * 0.05,
			1 - Math.exp(-dt * 8),
		);
		if (
			isMoving ||
			Math.abs(car.currentSteer - prevSteer) > 0.0002 ||
			Math.abs(car.visualGroup.rotation.z - prevRoll) > 0.0001
		) {
			car.visualGroup.updateMatrixWorld(true);
			car.carInvMatrixUniform.value.copy(car.visualGroup.matrixWorld).invert();
		}
		return;
	}

	for (const pivot of car.wheelSpinPivots) {
		pivot.rotation.x = car.spinAngle;
	}

	const clampedSteer = THREE.MathUtils.clamp(targetSteerRad, -0.52, 0.52);
	car.currentSteer = THREE.MathUtils.lerp(car.currentSteer, clampedSteer, 1 - Math.exp(-dt * 10));
	car.frontLeftSteer.rotation.y = car.currentSteer;
	car.frontRightSteer.rotation.y = car.currentSteer;

	car.bodyGroup.rotation.z = THREE.MathUtils.lerp(
		car.bodyGroup.rotation.z,
		-car.currentSteer * 0.08,
		1 - Math.exp(-dt * 8),
	);
	car.taillightMat.emissiveIntensity = THREE.MathUtils.lerp(
		car.taillightMat.emissiveIntensity,
		0.7 + brakeIntensity * 1.4,
		1 - Math.exp(-dt * 8),
	);
}
