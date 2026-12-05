import * as THREE from "three";
import { STATION_CENTERS, WORLD_Y } from "../steps-config";
import { buildDioramaPad, buildRoadRibbon } from "./diorama-geometry";
import type { DisposableTracker } from "./disposal";
import {
	createAsphaltMaterialTextures,
	createPlainAsphaltMaterialTextures,
	createPlazaTileTexture,
} from "./textures-world";

export interface DioramaWorld {
	highwayCurve: THREE.CatmullRomCurve3;
}

export function createPineTree(scale: number, tracker: DisposableTracker): THREE.Group {
	const group = new THREE.Group();
	group.scale.setScalar(scale);

	const moundGeo = tracker.trackGeo(new THREE.CylinderGeometry(0.42, 0.54, 0.08, 16));
	const moundMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.9 }),
	);
	const mound = new THREE.Mesh(moundGeo, moundMat);
	mound.position.y = 0.04;
	mound.receiveShadow = true;
	group.add(mound);

	const trunkGeo = tracker.trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.42, 8));
	const trunkMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x785032, roughness: 0.9 }),
	);
	const trunk = new THREE.Mesh(trunkGeo, trunkMat);
	trunk.position.y = 0.25;
	trunk.castShadow = true;
	group.add(trunk);

	const foliageMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x2f7d4c, roughness: 0.82 }),
	);
	const tiers = [
		{ r: 0.44, h: 0.68, y: 0.68 },
		{ r: 0.35, h: 0.58, y: 1.01 },
		{ r: 0.24, h: 0.48, y: 1.31 },
	];
	for (const tier of tiers) {
		const coneGeo = tracker.trackGeo(new THREE.ConeGeometry(tier.r, tier.h, 10));
		const cone = new THREE.Mesh(coneGeo, foliageMat);
		cone.position.y = tier.y;
		cone.castShadow = true;
		cone.receiveShadow = true;
		group.add(cone);
	}
	return group;
}

function createStreetLight(tracker: DisposableTracker): THREE.Group {
	const group = new THREE.Group();
	const poleMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 }),
	);
	const lampMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			color: 0xfef3c7,
			emissive: 0xfde68a,
			emissiveIntensity: 0.8,
			roughness: 0.2,
		}),
	);

	const pole = new THREE.Mesh(
		tracker.trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 2.05, 10)),
		poleMat,
	);
	pole.position.y = 1.025;
	pole.castShadow = true;
	group.add(pole);

	const arm = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(0.55, 0.05, 0.06)), poleMat);
	arm.position.set(0.24, 2.02, 0);
	group.add(arm);

	const head = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(0.26, 0.045, 0.14)), lampMat);
	head.position.set(0.44, 1.98, 0);
	group.add(head);

	return group;
}

export function buildDioramaWorld(scene: THREE.Scene, tracker: DisposableTracker): DioramaWorld {
	const slabMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xd9e2ec, roughness: 0.72, metalness: 0.04 }),
	);
	const curbMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55, metalness: 0.04 }),
	);
	const plazaMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: createPlazaTileTexture(tracker),
			roughness: 0.82,
			metalness: 0.03,
		}),
	);

	const plainAsphaltTex = createPlainAsphaltMaterialTextures(tracker, 4, 3);
	const padAsphaltMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: plainAsphaltTex.map,
			roughnessMap: plainAsphaltTex.roughnessMap,
			roughness: 0.92,
			metalness: 0.04,
		}),
	);

	const roadAsphaltTex = createAsphaltMaterialTextures(tracker);
	const roadMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: roadAsphaltTex.map,
			roughnessMap: roadAsphaltTex.roughnessMap,
			roughness: 0.9,
			metalness: 0.05,
		}),
	);

	const [rX, , rZ] = STATION_CENTERS.register;
	const [tX, , tZ] = STATION_CENTERS.theory;
	const [pX, , pZ] = STATION_CENTERS.practice;
	const [eX, , eZ] = STATION_CENTERS.exam;

	buildDioramaPad(rX, rZ, 7.4, 5.4, 1.1, slabMat, plazaMat, curbMat, tracker, scene);
	buildDioramaPad(tX, tZ, 8.4, 5.6, 1.1, slabMat, plazaMat, curbMat, tracker, scene);
	buildDioramaPad(pX, pZ, 11.6, 8.2, 1.3, slabMat, padAsphaltMat, curbMat, tracker, scene);
	buildDioramaPad(eX, eZ, 8.4, 5.8, 1.1, slabMat, plazaMat, curbMat, tracker, scene);

	const highwayCurve = new THREE.CatmullRomCurve3(
		[
			new THREE.Vector3(9.0, WORLD_Y.roadSurface, 10.7),
			new THREE.Vector3(14.9, WORLD_Y.roadSurface, 7.6),
			new THREE.Vector3(15.2, WORLD_Y.roadSurface, 0.0),
			new THREE.Vector3(15.2, WORLD_Y.roadSurface, -6.8),
			new THREE.Vector3(9.5, WORLD_Y.roadSurface, -10.4),
			new THREE.Vector3(3.0, WORLD_Y.roadSurface, -9.0),
			new THREE.Vector3(2.7, WORLD_Y.roadSurface, -3.5),
			new THREE.Vector3(-3.5, WORLD_Y.roadSurface, -3.5),
			new THREE.Vector3(-11.4, WORLD_Y.roadSurface, -3.5),
			new THREE.Vector3(-13.4, WORLD_Y.roadSurface, 2.2),
			new THREE.Vector3(-6.5, WORLD_Y.roadSurface, 8.6),
			new THREE.Vector3(1.8, WORLD_Y.roadSurface, 9.9),
		],
		true,
		"catmullrom",
		0.5,
	);

	buildRoadRibbon(highwayCurve, 2.8, 240, roadMat, slabMat, curbMat, tracker, scene);

	const treeSpots: [number, number, number][] = [
		[2.7, 3.8, 1.05],
		[2.7, 6.2, 0.85],
		[14.8, 11.2, 1.1],
		[-14.8, -8.5, 1.05],
		[-14.5, 7.5, 0.95],
		[-2.2, -9.5, 1.0],
		[14.5, -10.5, 0.92],
	];
	for (const [tx, tz, sc] of treeSpots) {
		const tree = createPineTree(sc, tracker);
		tree.position.set(tx, WORLD_Y.studioFloor, tz);
		scene.add(tree);
	}

	const lampSpots: [number, number, number][] = [
		[16.5, 3.6, Math.PI],
		[16.5, -4.0, Math.PI],
		[-14.8, 0.4, 0],
		[4.6, 11.4, -Math.PI / 2],
	];
	for (const [lx, lz, rotY] of lampSpots) {
		const lamp = createStreetLight(tracker);
		lamp.position.set(lx, WORLD_Y.studioFloor, lz);
		lamp.rotation.y = rotY;
		scene.add(lamp);
	}

	return { highwayCurve };
}
