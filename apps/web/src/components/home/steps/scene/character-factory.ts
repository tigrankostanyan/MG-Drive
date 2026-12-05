import * as THREE from "three";
import type { DisposableTracker } from "./disposal";

export type PersonAnimMode = "idle" | "walk" | "gesture" | "teach" | "cheer";

export interface MiniaturePersonOptions {
	shirtColor?: number;
	pantsColor?: number;
	skinColor?: number;
	hairColor?: number;
	scale?: number;
	phaseOffset?: number;
}

export interface ArticulatedPerson {
	root: THREE.Group;
	torsoGroup: THREE.Group;
	headGroup: THREE.Group;
	leftArmPivot: THREE.Group;
	rightArmPivot: THREE.Group;
	leftLegPivot: THREE.Group;
	rightLegPivot: THREE.Group;
	phaseOffset: number;
}

export function createMiniaturePerson(
	options: MiniaturePersonOptions,
	tracker: DisposableTracker,
): ArticulatedPerson {
	const {
		shirtColor = 0x2563eb,
		pantsColor = 0x1e293b,
		skinColor = 0xf1c29b,
		hairColor = 0x292524,
		scale = 1,
		phaseOffset = 0,
	} = options;

	const root = new THREE.Group();
	root.scale.setScalar(scale);

	const shirtMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65, metalness: 0.05 }),
	);
	const pantsMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78, metalness: 0.05 }),
	);
	const skinMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6, metalness: 0.02 }),
	);
	const hairMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.72, metalness: 0.04 }),
	);
	const shoeMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75 }),
	);

	// Articulated legs
	const legGeo = tracker.trackGeo(new THREE.CapsuleGeometry(0.042, 0.2, 4, 8));
	const shoeGeo = tracker.trackGeo(new THREE.BoxGeometry(0.085, 0.048, 0.125));

	const buildLeg = (x: number) => {
		const pivot = new THREE.Group();
		pivot.position.set(x, 0.34, 0);
		const leg = new THREE.Mesh(legGeo, pantsMat);
		leg.position.y = -0.15;
		leg.castShadow = true;
		const shoe = new THREE.Mesh(shoeGeo, shoeMat);
		shoe.position.set(0, -0.31, 0.02);
		pivot.add(leg, shoe);
		root.add(pivot);
		return pivot;
	};

	const leftLegPivot = buildLeg(-0.068);
	const rightLegPivot = buildLeg(0.068);

	// Torso + head + articulated arms
	const torsoGroup = new THREE.Group();
	torsoGroup.position.set(0, 0.34, 0);
	root.add(torsoGroup);

	const torsoGeo = tracker.trackGeo(new THREE.CapsuleGeometry(0.105, 0.2, 6, 12));
	const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
	torsoMesh.position.y = 0.16;
	torsoMesh.scale.set(1.15, 1, 0.82);
	torsoMesh.castShadow = true;
	torsoGroup.add(torsoMesh);

	const headGroup = new THREE.Group();
	headGroup.position.set(0, 0.39, 0);
	torsoGroup.add(headGroup);

	const headGeo = tracker.trackGeo(new THREE.SphereGeometry(0.095, 14, 14));
	const headMesh = new THREE.Mesh(headGeo, skinMat);
	headMesh.position.y = 0.05;
	headMesh.castShadow = true;
	headGroup.add(headMesh);

	const hairGeo = tracker.trackGeo(
		new THREE.SphereGeometry(0.099, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
	);
	const hairMesh = new THREE.Mesh(hairGeo, hairMat);
	hairMesh.position.set(0, 0.058, -0.01);
	hairMesh.rotation.x = -0.22;
	headGroup.add(hairMesh);

	const armGeo = tracker.trackGeo(new THREE.CapsuleGeometry(0.034, 0.18, 4, 8));
	const handGeo = tracker.trackGeo(new THREE.SphereGeometry(0.036, 8, 8));

	const buildArm = (x: number) => {
		const pivot = new THREE.Group();
		pivot.position.set(x, 0.28, 0);
		const arm = new THREE.Mesh(armGeo, shirtMat);
		arm.position.y = -0.11;
		arm.castShadow = true;
		const hand = new THREE.Mesh(handGeo, skinMat);
		hand.position.y = -0.23;
		pivot.add(arm, hand);
		torsoGroup.add(pivot);
		return pivot;
	};

	const leftArmPivot = buildArm(-0.155);
	const rightArmPivot = buildArm(0.155);

	return {
		root,
		torsoGroup,
		headGroup,
		leftArmPivot,
		rightArmPivot,
		leftLegPivot,
		rightLegPivot,
		phaseOffset,
	};
}

export function updatePersonAnimation(
	person: ArticulatedPerson,
	elapsed: number,
	mode: PersonAnimMode,
	intensity = 1,
): void {
	const t = elapsed + person.phaseOffset;

	if (mode === "walk") {
		const stride = Math.sin(t * 5.2) * 0.55 * intensity;
		person.leftLegPivot.rotation.x = stride;
		person.rightLegPivot.rotation.x = -stride;
		person.leftArmPivot.rotation.x = -stride * 0.75;
		person.rightArmPivot.rotation.x = stride * 0.75;
		person.leftArmPivot.rotation.z = 0.08;
		person.rightArmPivot.rotation.z = -0.08;
		person.torsoGroup.position.y = 0.34 + Math.abs(Math.cos(t * 5.2)) * 0.025 * intensity;
		person.headGroup.rotation.y = Math.sin(t * 1.4) * 0.12;
		return;
	}

	person.leftLegPivot.rotation.x = 0;
	person.rightLegPivot.rotation.x = 0;

	if (mode === "cheer") {
		const bounce = Math.abs(Math.sin(t * 5.8)) * 0.08 * intensity;
		person.torsoGroup.position.y = 0.34 + bounce;
		person.leftArmPivot.rotation.x = -2.45 + Math.sin(t * 7.2) * 0.32 * intensity;
		person.rightArmPivot.rotation.x = -2.45 + Math.cos(t * 7.2) * 0.32 * intensity;
		person.leftArmPivot.rotation.z = -0.28;
		person.rightArmPivot.rotation.z = 0.28;
		person.headGroup.rotation.x = -0.12 + Math.sin(t * 5.8) * 0.08;
		return;
	}

	if (mode === "teach" || mode === "gesture") {
		const speed = mode === "teach" ? 3.4 : 2.6;
		person.torsoGroup.position.y = 0.34 + Math.sin(t * 2.4) * 0.012;
		person.rightArmPivot.rotation.x = -0.85 + Math.sin(t * speed) * 0.42 * intensity;
		person.rightArmPivot.rotation.z = -0.24;
		person.leftArmPivot.rotation.x = -0.35 + Math.cos(t * speed * 0.8) * 0.22 * intensity;
		person.leftArmPivot.rotation.z = 0.15;
		person.headGroup.rotation.y = Math.sin(t * 1.8) * 0.24;
		return;
	}

	// Idle subtle breathing + look
	person.torsoGroup.position.y = 0.34 + Math.sin(t * 2.1) * 0.008;
	person.leftArmPivot.rotation.x = Math.sin(t * 1.7) * 0.06;
	person.rightArmPivot.rotation.x = -Math.sin(t * 1.7) * 0.06;
	person.leftArmPivot.rotation.z = 0.08;
	person.rightArmPivot.rotation.z = -0.08;
	person.headGroup.rotation.y = Math.sin(t * 1.1) * 0.15;
}
