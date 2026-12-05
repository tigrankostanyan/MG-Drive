import * as THREE from "three";
import { type BuildingSpec, createInstancedCoastalBuildings } from "./buildings";
import {
	createCoastalPromenadeRailing,
	createCoastalSea,
	createCoastalSkyDome,
	createDistantCoastalHills,
} from "./coastal-backdrop";
import { createInstancedBotanicalTrees, type TreeSpec } from "./foliage";
import { createArchitecturalGlassTexture, createStopSignTexture } from "./prop-textures";
import {
	createInstancedCrosswalks,
	createInstancedStopSigns,
	createInstancedStreetLamps,
	createInstancedTrafficCones,
	type StopSignSpec,
	type StreetLampSpec,
} from "./street-props";
import {
	createCrosswalkTexture,
	createPromenadePaverTexture,
	createRealisticAsphaltTextures,
	createRealisticGrassTexture,
} from "./textures";

export interface DioramaHandles {
	group: THREE.Group;
	update: (elapsed: number) => void;
	dispose: () => void;
}

const CONE_POSITIONS: [number, number][] = [
	[-1.78, 2.3],
	[-1.78, 5.4],
	[1.65, 1.8],
	[1.65, 5.4],
	[1.65, -2.1],
	[4.85, 2.8],
];

const STOP_SPECS: StopSignSpec[] = [
	{ x: 6.25, z: 6.8, rotY: -0.14 },
	{ x: -2.85, z: 16.5, rotY: Math.PI - 0.1 },
	{ x: 6.25, z: 22.0, rotY: Math.PI + 0.1 },
];

const BUILDING_SPECS: BuildingSpec[] = [
	{ x: 12.2, z: 1.5, w: 5.2, h: 6.4, d: 5.4, floors: 4, tone: "travertine" },
	{ x: 12.4, z: 10.2, w: 5.0, h: 8.2, d: 5.6, floors: 5, tone: "pearl" },
	{ x: 12.2, z: 19.5, w: 5.4, h: 6.8, d: 5.4, floors: 4, tone: "sandstone" },
	{ x: 12.5, z: 29.0, w: 5.6, h: 9.0, d: 5.8, floors: 5, tone: "travertine" },
	{ x: 12.4, z: 39.5, w: 5.2, h: 7.4, d: 5.4, floors: 4, tone: "pearl" },
	{ x: 12.6, z: 51.0, w: 5.8, h: 8.4, d: 6.0, floors: 5, tone: "sandstone" },
	{ x: -10.2, z: 15.8, w: 5.2, h: 6.8, d: 5.4, floors: 4, tone: "pearl" },
	{ x: -10.4, z: 25.4, w: 5.4, h: 8.4, d: 5.8, floors: 5, tone: "travertine" },
	{ x: -10.2, z: 35.8, w: 5.0, h: 6.6, d: 5.2, floors: 4, tone: "sandstone" },
	{ x: -10.5, z: 46.8, w: 5.6, h: 8.8, d: 5.8, floors: 5, tone: "pearl" },
	{ x: -10.4, z: 58.0, w: 5.4, h: 7.2, d: 5.4, floors: 4, tone: "travertine" },
];

const TREE_SPECS: TreeSpec[] = [
	{ x: 7.35, z: -4.2, scale: 1.06, seed: 101 },
	{ x: 7.35, z: 4.8, scale: 1.12, seed: 202 },
	{ x: 7.35, z: 13.8, scale: 1.04, seed: 303 },
	{ x: 7.35, z: 23.0, scale: 1.15, seed: 404 },
	{ x: 7.35, z: 32.8, scale: 1.08, seed: 505 },
	{ x: 7.35, z: 43.0, scale: 1.12, seed: 606 },
	{ x: 7.35, z: 54.0, scale: 1.05, seed: 707 },
	{ x: -4.4, z: 10.8, scale: 1.08, seed: 808 },
	{ x: -4.4, z: 19.6, scale: 1.14, seed: 909 },
	{ x: -4.4, z: 29.2, scale: 1.04, seed: 1010 },
	{ x: -4.4, z: 39.2, scale: 1.16, seed: 1111 },
	{ x: -4.4, z: 49.5, scale: 1.06, seed: 1212 },
	{ x: -4.4, z: 60.0, scale: 1.1, seed: 1313 },
	{ x: -11.8, z: -5.2, scale: 1.12, seed: 1414 },
	{ x: -12.2, z: 4.2, scale: 1.05, seed: 1515 },
	{ x: -6.8, z: -3.6, scale: 1.04, seed: 1616 },
	{ x: -7.8, z: 3.4, scale: 1.1, seed: 1717 },
];

const LAMP_SPECS: StreetLampSpec[] = [
	{ x: 6.45, z: -0.6, facing: -1 },
	{ x: 6.45, z: 14.5, facing: -1 },
	{ x: 6.45, z: 24.5, facing: -1 },
	{ x: 6.45, z: 36.5, facing: -1 },
	{ x: 6.45, z: 50.0, facing: -1 },
	{ x: -3.25, z: 14.2, facing: 1 },
	{ x: -3.25, z: 27.0, facing: 1 },
	{ x: -3.25, z: 41.0, facing: 1 },
	{ x: -3.25, z: 55.0, facing: 1 },
];

function addStatic(parent: THREE.Group, mesh: THREE.Mesh): void {
	mesh.matrixAutoUpdate = false;
	mesh.updateMatrix();
	parent.add(mesh);
}

export function createDrivingSchoolDiorama(): DioramaHandles {
	const env = new THREE.Group();
	env.name = "coastal_driving_boulevard";

	env.add(createCoastalSkyDome());
	env.add(createDistantCoastalHills());

	const { mesh: seaMesh, uniformTime: seaTime } = createCoastalSea();
	env.add(seaMesh);

	const roadCenterX = 1.65;
	const roadStartZ = -6.8;
	const roadEndZ = 95.0;
	const roadW = 8.4;
	const roadL = roadEndZ - roadStartZ;
	const roadCenterZ = (roadStartZ + roadEndZ) / 2;

	const { map: roadMap, roughnessMap: roadRoughMap } = createRealisticAsphaltTextures();
	const roadGeo = new THREE.PlaneGeometry(roadW, roadL);
	roadGeo.rotateX(-Math.PI / 2);
	const roadMesh = new THREE.Mesh(
		roadGeo,
		new THREE.MeshStandardMaterial({
			map: roadMap,
			roughnessMap: roadRoughMap,
			roughness: 0.88,
			metalness: 0.05,
		}),
	);
	roadMesh.position.set(roadCenterX, -0.002, roadCenterZ);
	roadMesh.receiveShadow = true;
	addStatic(env, roadMesh);

	env.add(
		createInstancedCrosswalks(
			roadCenterX,
			roadW * 0.86,
			2.2,
			[-3.9, 4.2, 18.5, 38.0],
			createCrosswalkTexture(),
		),
	);

	const paverTex = createPromenadePaverTexture();
	const sidewalkMat = new THREE.MeshStandardMaterial({
		map: paverTex,
		roughness: 0.82,
		metalness: 0.03,
	});
	const curbMat = new THREE.MeshStandardMaterial({
		color: 0xcfd4dc,
		roughness: 0.68,
		metalness: 0.05,
	});

	const sidewalkH = 0.14;
	const leftSidewalkW = 16.0;
	const rightSidewalkW = 22.0;
	const leftWalkwayW = 1.65;
	const rightWalkwayW = 1.1;

	const leftWalkway = new THREE.Mesh(
		new THREE.BoxGeometry(leftWalkwayW, sidewalkH, roadL),
		sidewalkMat,
	);
	leftWalkway.position.set(
		roadCenterX - roadW / 2 - leftWalkwayW / 2,
		sidewalkH / 2 - 0.002,
		roadCenterZ,
	);
	leftWalkway.receiveShadow = true;
	addStatic(env, leftWalkway);

	const rightWalkway = new THREE.Mesh(
		new THREE.BoxGeometry(rightWalkwayW, sidewalkH, roadL),
		sidewalkMat,
	);
	rightWalkway.position.set(
		roadCenterX + roadW / 2 + rightWalkwayW / 2,
		sidewalkH / 2 - 0.002,
		roadCenterZ,
	);
	rightWalkway.receiveShadow = true;
	addStatic(env, rightWalkway);

	const grassTex = createRealisticGrassTexture();
	const grassMat = new THREE.MeshStandardMaterial({
		map: grassTex,
		roughness: 0.95,
		metalness: 0.0,
	});

	const leftLawnW = leftSidewalkW - leftWalkwayW;
	const leftLawn = new THREE.Mesh(
		new THREE.BoxGeometry(leftLawnW, sidewalkH + 0.012, roadL),
		grassMat,
	);
	leftLawn.position.set(
		roadCenterX - roadW / 2 - leftWalkwayW - leftLawnW / 2,
		(sidewalkH + 0.012) / 2 - 0.002,
		roadCenterZ,
	);
	leftLawn.receiveShadow = true;
	addStatic(env, leftLawn);

	const rightLawnW = rightSidewalkW - rightWalkwayW;
	const rightLawn = new THREE.Mesh(
		new THREE.BoxGeometry(rightLawnW, sidewalkH + 0.012, roadL),
		grassMat,
	);
	rightLawn.position.set(
		roadCenterX + roadW / 2 + rightWalkwayW + rightLawnW / 2,
		(sidewalkH + 0.012) / 2 - 0.002,
		roadCenterZ,
	);
	rightLawn.receiveShadow = true;
	addStatic(env, rightLawn);

	const borderGeo = new THREE.BoxGeometry(0.14, sidewalkH + 0.02, roadL);
	for (const bx of [
		roadCenterX - roadW / 2 - leftWalkwayW,
		roadCenterX + roadW / 2 + rightWalkwayW,
	]) {
		const border = new THREE.Mesh(borderGeo, curbMat);
		border.position.set(bx, (sidewalkH + 0.02) / 2 - 0.002, roadCenterZ);
		border.receiveShadow = true;
		addStatic(env, border);
	}

	const promenadePaverTex = paverTex.clone();
	promenadePaverTex.needsUpdate = true;
	promenadePaverTex.repeat.set(22, 0.7);
	const promenadeMat = new THREE.MeshStandardMaterial({
		map: promenadePaverTex,
		roughness: 0.82,
		metalness: 0.03,
	});
	const promenadeDeck = new THREE.Mesh(
		new THREE.BoxGeometry(roadW + leftSidewalkW + rightSidewalkW + 40, sidewalkH + 0.02, 2.16),
		promenadeMat,
	);
	promenadeDeck.position.set(roadCenterX, sidewalkH / 2 - 0.002, -7.9);
	promenadeDeck.receiveShadow = true;
	addStatic(env, promenadeDeck);

	const curbGeo = new THREE.BoxGeometry(0.22, sidewalkH + 0.015, roadL);
	for (const cx of [roadCenterX - roadW / 2 - 0.1, roadCenterX + roadW / 2 + 0.1]) {
		const curb = new THREE.Mesh(curbGeo, curbMat);
		curb.position.set(cx, (sidewalkH + 0.015) / 2 - 0.002, roadCenterZ);
		curb.receiveShadow = true;
		addStatic(env, curb);
	}

	env.add(createCoastalPromenadeRailing(-8.8, -42, 46));

	const landApron = new THREE.Mesh(
		new THREE.PlaneGeometry(88, 140),
		new THREE.MeshStandardMaterial({ color: 0xd8d7d0, roughness: 0.94 }),
	);
	landApron.rotation.x = -Math.PI / 2;
	landApron.position.set(2.0, -0.025, 61.4);
	landApron.receiveShadow = true;
	addStatic(env, landApron);

	env.add(createInstancedTrafficCones(CONE_POSITIONS));
	env.add(createInstancedStopSigns(STOP_SPECS, sidewalkH, createStopSignTexture()));
	env.add(
		createInstancedCoastalBuildings(BUILDING_SPECS, sidewalkH, createArchitecturalGlassTexture()),
	);
	env.add(createInstancedBotanicalTrees(TREE_SPECS, sidewalkH));
	env.add(createInstancedStreetLamps(LAMP_SPECS, sidewalkH));

	const dispose = () => {
		const geos = new Set<THREE.BufferGeometry>();
		const mats = new Set<THREE.Material>();
		const texs = new Set<THREE.Texture>();
		env.traverse((obj) => {
			if (obj instanceof THREE.Mesh) {
				geos.add(obj.geometry);
				const list = Array.isArray(obj.material) ? obj.material : [obj.material];
				for (const m of list) {
					mats.add(m);
					if ("map" in m && m.map instanceof THREE.Texture) texs.add(m.map);
					if ("roughnessMap" in m && m.roughnessMap instanceof THREE.Texture) {
						texs.add(m.roughnessMap);
					}
				}
			}
		});
		for (const g of geos) g.dispose();
		for (const m of mats) m.dispose();
		for (const t of texs) t.dispose();
	};

	return {
		group: env,
		update: (elapsed: number) => {
			seaTime.value = elapsed;
		},
		dispose,
	};
}
