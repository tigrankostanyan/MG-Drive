import * as THREE from "three";
import { WORLD_Y } from "../steps-config";
import type { DisposableTracker } from "./disposal";
import { createPracticeBannerTexture } from "./textures-ui";

export interface TrafficLightRig {
	redMat: THREE.MeshStandardMaterial;
	amberMat: THREE.MeshStandardMaterial;
	greenMat: THREE.MeshStandardMaterial;
}

export function buildStadiumTrackCurve(): THREE.CatmullRomCurve3 {
	const leftCx = -7.1;
	const rightCx = -3.3;
	const cz = 2.2;
	const radius = 2.65;
	const pts: THREE.Vector3[] = [];
	const stepsPerStraight = 8;
	const stepsPerArc = 24;

	for (let i = 0; i < stepsPerStraight; i++) {
		const x = THREE.MathUtils.lerp(rightCx, leftCx, i / stepsPerStraight);
		pts.push(new THREE.Vector3(x, WORLD_Y.carOnPad, cz + radius));
	}
	for (let i = 0; i < stepsPerArc; i++) {
		const a = THREE.MathUtils.lerp(Math.PI / 2, (3 * Math.PI) / 2, i / stepsPerArc);
		pts.push(
			new THREE.Vector3(leftCx + Math.cos(a) * radius, WORLD_Y.carOnPad, cz + Math.sin(a) * radius),
		);
	}
	for (let i = 0; i < stepsPerStraight; i++) {
		const x = THREE.MathUtils.lerp(leftCx, rightCx, i / stepsPerStraight);
		pts.push(new THREE.Vector3(x, WORLD_Y.carOnPad, cz - radius));
	}
	for (let i = 0; i < stepsPerArc; i++) {
		const a = THREE.MathUtils.lerp(-Math.PI / 2, Math.PI / 2, i / stepsPerArc);
		pts.push(
			new THREE.Vector3(
				rightCx + Math.cos(a) * radius,
				WORLD_Y.carOnPad,
				cz + Math.sin(a) * radius,
			),
		);
	}

	return new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.25);
}

export function buildTrackSurfaceMesh(
	curve: THREE.CatmullRomCurve3,
	width: number,
	segments: number,
	mat: THREE.Material,
	tracker: DisposableTracker,
): THREE.Mesh {
	const halfW = width * 0.5;
	const positions: number[] = [];
	const normals: number[] = [];
	const uvs: number[] = [];
	const indices: number[] = [];
	const up = new THREE.Vector3(0, 1, 0);

	for (let i = 0; i <= segments; i++) {
		const t = (i / segments) % 1;
		const pt = curve.getPointAt(t);
		const tangent = curve.getTangentAt(t).normalize();
		const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

		const lp = pt.clone().addScaledVector(right, -halfW);
		const rp = pt.clone().addScaledVector(right, halfW);
		positions.push(lp.x, WORLD_Y.bayAsphalt, lp.z, rp.x, WORLD_Y.bayAsphalt, rp.z);
		normals.push(0, 1, 0, 0, 1, 0);
		uvs.push(0, i / segments, 1, i / segments);

		if (i < segments) {
			const base = i * 2;
			indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
		}
	}

	const geo = tracker.trackGeo(new THREE.BufferGeometry());
	geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
	geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
	geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
	geo.setIndex(indices);

	const mesh = new THREE.Mesh(geo, mat);
	mesh.receiveShadow = true;
	return mesh;
}

export function buildTrafficLight(
	x: number,
	y: number,
	z: number,
	rotY: number,
	root: THREE.Group,
	tracker: DisposableTracker,
): TrafficLightRig {
	const group = new THREE.Group();
	group.position.set(x, y, z);
	group.rotation.y = rotY;
	root.add(group);

	const poleMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.6 }),
	);
	const pole = new THREE.Mesh(
		tracker.trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 1.45, 10)),
		poleMat,
	);
	pole.position.y = 0.725;
	pole.castShadow = true;
	group.add(pole);

	const housing = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(0.24, 0.58, 0.2)), poleMat);
	housing.position.y = 1.44;
	housing.castShadow = true;
	group.add(housing);

	const bulbGeo = tracker.trackGeo(new THREE.SphereGeometry(0.062, 10, 10));
	const redMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.2 }),
	);
	const amberMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.2 }),
	);
	const greenMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.4 }),
	);

	const redBulb = new THREE.Mesh(bulbGeo, redMat);
	redBulb.position.set(0, 1.61, 0.1);
	const amberBulb = new THREE.Mesh(bulbGeo, amberMat);
	amberBulb.position.set(0, 1.44, 0.1);
	const greenBulb = new THREE.Mesh(bulbGeo, greenMat);
	greenBulb.position.set(0, 1.27, 0.1);
	group.add(redBulb, amberBulb, greenBulb);

	return { redMat, amberMat, greenMat };
}

export function buildPracticeGantryAndProps(root: THREE.Group, tracker: DisposableTracker): void {
	const gantryGroup = new THREE.Group();
	gantryGroup.position.set(-5.2, WORLD_Y.padSurface, -1.65);
	root.add(gantryGroup);

	const gantryMetalMat = tracker.trackMat(
		new THREE.MeshPhysicalMaterial({
			color: 0xdbeafe,
			roughness: 0.28,
			metalness: 0.45,
			clearcoat: 0.6,
		}),
	);
	const legGeo = tracker.trackGeo(new THREE.CylinderGeometry(0.065, 0.08, 2.35, 12));
	for (const lx of [-1.9, 1.9]) {
		const leg = new THREE.Mesh(legGeo, gantryMetalMat);
		leg.position.set(lx, 1.175, 0);
		leg.castShadow = true;
		gantryGroup.add(leg);
	}

	const bannerFrame = new THREE.Mesh(
		tracker.trackGeo(new THREE.BoxGeometry(4.26, 1.24, 0.14)),
		gantryMetalMat,
	);
	bannerFrame.position.set(0, 2.25, 0);
	bannerFrame.castShadow = true;
	gantryGroup.add(bannerFrame);

	const bannerTex = createPracticeBannerTexture(tracker);
	const bannerFace = new THREE.Mesh(
		tracker.trackGeo(new THREE.PlaneGeometry(4.1, 1.15)),
		tracker.trackMat(
			new THREE.MeshStandardMaterial({
				map: bannerTex,
				emissiveMap: bannerTex,
				emissive: 0xffffff,
				emissiveIntensity: 0.2,
				roughness: 0.3,
			}),
		),
	);
	bannerFace.position.set(0, 2.25, 0.076);
	gantryGroup.add(bannerFace);

	const boothMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }),
	);
	const trimMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 }),
	);
	const boothGeo = tracker.trackGeo(new THREE.BoxGeometry(0.95, 0.9, 0.85));
	const roofGeo = tracker.trackGeo(new THREE.BoxGeometry(1.06, 0.14, 0.96));
	for (const [bx, bz] of [
		[-9.65, -0.85],
		[-0.75, -0.85],
	] as const) {
		const booth = new THREE.Mesh(boothGeo, boothMat);
		booth.position.set(bx, WORLD_Y.padSurface + 0.45, bz);
		booth.castShadow = true;
		const roof = new THREE.Mesh(roofGeo, trimMat);
		roof.position.set(bx, WORLD_Y.padSurface + 0.96, bz);
		roof.castShadow = true;
		root.add(booth, roof);
	}

	const coneBaseGeo = tracker.trackGeo(new THREE.BoxGeometry(0.24, 0.04, 0.24));
	const coneBodyGeo = tracker.trackGeo(new THREE.ConeGeometry(0.095, 0.32, 12));
	const coneRingGeo = tracker.trackGeo(new THREE.CylinderGeometry(0.056, 0.072, 0.08, 12));
	const orangeMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }),
	);
	const whiteConeMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
	);

	for (const cz of [1.05, 3.35]) {
		for (const cx of [-6.8, -5.7, -4.7, -3.6]) {
			const g = new THREE.Group();
			g.position.set(cx, WORLD_Y.padSurface, cz);
			const base = new THREE.Mesh(coneBaseGeo, orangeMat);
			base.position.y = 0.02;
			const body = new THREE.Mesh(coneBodyGeo, orangeMat);
			body.position.y = 0.18;
			body.castShadow = true;
			const ring = new THREE.Mesh(coneRingGeo, whiteConeMat);
			ring.position.y = 0.21;
			g.add(base, body, ring);
			root.add(g);
		}
	}
}
