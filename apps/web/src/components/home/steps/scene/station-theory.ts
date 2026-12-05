import * as THREE from "three";
import { WORLD_Y } from "../steps-config";
import { createModularCar, updateCarRig } from "./car-factory";
import { createMiniaturePerson, updatePersonAnimation } from "./character-factory";
import type { DisposableTracker } from "./disposal";
import type { StationUpdater } from "./station-register";
import { createRoadSignBoardTexture, createTextbookSpreadTexture } from "./textures-ui";
import {
	createPlainAsphaltMaterialTextures,
	createRoadSignIconTexture,
	createWoodDeckTexture,
	type RoadSignKind,
} from "./textures-world";

export function buildTheoryStation(scene: THREE.Scene, tracker: DisposableTracker): StationUpdater {
	const root = new THREE.Group();
	scene.add(root);

	// Wooden classroom deck on Station 2 (top at WORLD_Y.woodDeckTop).
	const deckGeo = tracker.trackGeo(new THREE.BoxGeometry(5.6, 0.08, 4.2));
	const deckMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: createWoodDeckTexture(tracker),
			roughness: 0.74,
			metalness: 0.04,
		}),
	);
	const deckMesh = new THREE.Mesh(deckGeo, deckMat);
	deckMesh.position.set(8.1, 0.46, -5.6);
	deckMesh.receiveShadow = true;
	deckMesh.castShadow = true;
	root.add(deckMesh);

	// Giant open 3D textbook gently angled toward the viewer for clear legibility
	const bookGroup = new THREE.Group();
	bookGroup.position.set(6.6, WORLD_Y.woodDeckTop, -4.75);
	bookGroup.rotation.y = 0.06;
	root.add(bookGroup);

	const standTilt = new THREE.Group();
	standTilt.position.set(0, 0.14, 0);
	standTilt.rotation.x = 0.24;
	bookGroup.add(standTilt);

	const standBase = new THREE.Mesh(
		tracker.trackGeo(new THREE.BoxGeometry(1.7, 0.14, 0.65)),
		tracker.trackMat(new THREE.MeshStandardMaterial({ color: 0xb47b49, roughness: 0.72 })),
	);
	standBase.position.set(0, 0.07, -0.05);
	standBase.castShadow = true;
	bookGroup.add(standBase);

	const coverGeo = tracker.trackGeo(new THREE.BoxGeometry(2.36, 0.08, 1.56));
	const coverMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 }),
	);
	const cover = new THREE.Mesh(coverGeo, coverMat);
	cover.position.y = 0.04;
	cover.castShadow = true;
	standTilt.add(cover);

	const pageBlockGeo = tracker.trackGeo(new THREE.BoxGeometry(2.2, 0.11, 1.42));
	const pageBlockMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }),
	);
	const pageBlock = new THREE.Mesh(pageBlockGeo, pageBlockMat);
	pageBlock.position.y = 0.13;
	pageBlock.castShadow = true;
	standTilt.add(pageBlock);

	const spreadGeo = tracker.trackGeo(new THREE.PlaneGeometry(2.18, 1.4, 24, 1));
	const posAttr = spreadGeo.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < posAttr.count; i++) {
		const px = posAttr.getX(i);
		const arch = Math.sin((Math.abs(px) / 1.09) * Math.PI) * 0.085;
		posAttr.setZ(i, arch);
	}
	spreadGeo.computeVertexNormals();
	const spreadTex = createTextbookSpreadTexture(tracker);
	const spreadMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: spreadTex,
			emissiveMap: spreadTex,
			emissive: 0xffffff,
			emissiveIntensity: 0.14,
			roughness: 0.62,
		}),
	);
	const spread = new THREE.Mesh(spreadGeo, spreadMat);
	spread.rotation.x = -Math.PI / 2;
	spread.position.y = 0.195;
	standTilt.add(spread);

	// Straight-on frosted glass road-sign poster board facing +Z squarely
	const boardGroup = new THREE.Group();
	boardGroup.position.set(8.25, WORLD_Y.woodDeckTop, -7.15);
	boardGroup.rotation.y = 0;
	root.add(boardGroup);

	const frameGeo = tracker.trackGeo(new THREE.BoxGeometry(3.25, 2.08, 0.12));
	const frameMat = tracker.trackMat(
		new THREE.MeshPhysicalMaterial({
			color: 0xe2e8f0,
			roughness: 0.25,
			metalness: 0.45,
			clearcoat: 0.6,
		}),
	);
	const frame = new THREE.Mesh(frameGeo, frameMat);
	frame.position.y = 1.48;
	frame.castShadow = true;
	boardGroup.add(frame);

	const legGeo = tracker.trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 0.54, 12));
	for (const sx of [-1.25, 1.25]) {
		const leg = new THREE.Mesh(legGeo, frameMat);
		leg.position.set(sx, 0.27, 0);
		leg.castShadow = true;
		boardGroup.add(leg);
	}

	const boardFaceW = 3.08;
	const boardFaceH = 1.92;
	const boardFaceGeo = tracker.trackGeo(new THREE.PlaneGeometry(boardFaceW, boardFaceH));
	const boardFaceTex = createRoadSignBoardTexture(tracker);
	const boardFaceMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: boardFaceTex,
			emissiveMap: boardFaceTex,
			emissive: 0xffffff,
			emissiveIntensity: 0.18,
			roughness: 0.34,
		}),
	);
	const boardFace = new THREE.Mesh(boardFaceGeo, boardFaceMat);
	boardFace.position.set(0, 1.48, 0.066);
	boardGroup.add(boardFace);

	const signKinds: RoadSignKind[] = [
		"warning-pedestrian",
		"warning-turn",
		"speed-60",
		"no-entry",
		"mandatory-straight",
		"stop",
	];
	const signMeshes: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
	const signGeo = tracker.trackGeo(new THREE.PlaneGeometry(0.56, 0.56));

	// Align 3D sign plaques with blueprint grid cells.
	const colOffsets = [-0.914, 0, 0.914];
	const rowHeights = [1.606, 0.964];

	signKinds.forEach((kind, idx) => {
		const row = Math.floor(idx / 3);
		const col = idx % 3;
		const tex = createRoadSignIconTexture(kind, tracker);
		const mat = tracker.trackMat(
			new THREE.MeshStandardMaterial({
				map: tex,
				emissiveMap: tex,
				emissive: 0xffffff,
				emissiveIntensity: 0.08,
				transparent: true,
				alphaTest: 0.1,
				roughness: 0.28,
			}),
		);
		const mesh = new THREE.Mesh(signGeo, mat);
		mesh.position.set(colOffsets[col] ?? 0, rowHeights[row] ?? 1.2, 0.086);
		boardGroup.add(mesh);
		signMeshes.push({ mesh, mat });
	});

	// Instructor lectern, instructor & student cleanly spaced on the wood deck
	const lecternMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xc28e5c, roughness: 0.72 }),
	);
	const lecternGroup = new THREE.Group();
	lecternGroup.position.set(9.75, WORLD_Y.woodDeckTop, -5.6);
	lecternGroup.rotation.y = -0.4;
	root.add(lecternGroup);

	const lecternBody = new THREE.Mesh(
		tracker.trackGeo(new THREE.BoxGeometry(0.48, 0.72, 0.38)),
		lecternMat,
	);
	lecternBody.position.y = 0.36;
	lecternBody.castShadow = true;
	lecternGroup.add(lecternBody);

	const instructor = createMiniaturePerson(
		{ shirtColor: 0x1d4ed8, pantsColor: 0x0f172a, phaseOffset: 0.9 },
		tracker,
	);
	instructor.root.position.set(9.65, WORLD_Y.woodDeckTop, -5.15);
	instructor.root.rotation.y = -0.35;
	root.add(instructor.root);

	const studentDesk = new THREE.Mesh(
		tracker.trackGeo(new THREE.BoxGeometry(0.55, 0.36, 0.38)),
		lecternMat,
	);
	studentDesk.position.set(8.65, WORLD_Y.woodDeckTop + 0.18, -5.05);
	studentDesk.castShadow = true;
	root.add(studentDesk);

	const student = createMiniaturePerson(
		{ shirtColor: 0x0ea5e9, pantsColor: 0x334155, phaseOffset: 2.1 },
		tracker,
	);
	student.root.position.set(8.65, WORLD_Y.woodDeckTop, -4.45);
	student.root.rotation.y = Math.PI - 0.15;
	root.add(student.root);

	// Asphalt bay on Pad 2 right side.
	const bayTex = createPlainAsphaltMaterialTextures(tracker, 1, 2);
	const bayMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: bayTex.map,
			roughnessMap: bayTex.roughnessMap,
			roughness: 0.9,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		}),
	);
	const bayMesh = new THREE.Mesh(tracker.trackGeo(new THREE.PlaneGeometry(1.8, 3.5)), bayMat);
	bayMesh.rotation.x = -Math.PI / 2;
	bayMesh.position.set(11.95, WORLD_Y.bayAsphalt, -5.5);
	bayMesh.receiveShadow = true;
	root.add(bayMesh);

	const stationCar = createModularCar(
		{ bodyColor: 0xf8fafc, hasRoofSign: true, hasLivery: true, scale: 0.92 },
		tracker,
	);
	stationCar.root.position.set(11.95, WORLD_Y.carOnPad, -5.5);
	stationCar.root.rotation.y = 0.18;
	root.add(stationCar.root);

	return {
		cars: [stationCar],
		update: (elapsed: number, dt: number, focusProgress: number) => {
			updatePersonAnimation(instructor, elapsed, "teach", 0.75 + focusProgress * 0.45);
			updatePersonAnimation(student, elapsed, "idle", 1);

			const activeSignIdx =
				focusProgress > 0.08
					? Math.floor((focusProgress * 5.99 + elapsed * 0.45) % signMeshes.length)
					: Math.floor((elapsed * 0.8) % signMeshes.length);

			signMeshes.forEach((entry, idx) => {
				const isHot = idx === activeSignIdx;
				const targetScale = isHot ? 1.15 + Math.sin(elapsed * 5) * 0.035 : 1.0;
				const targetEmissive = isHot ? 0.52 : 0.08;
				entry.mesh.scale.setScalar(
					THREE.MathUtils.lerp(entry.mesh.scale.x, targetScale, 1 - Math.exp(-dt * 10)),
				);
				entry.mat.emissiveIntensity = THREE.MathUtils.lerp(
					entry.mat.emissiveIntensity,
					targetEmissive,
					1 - Math.exp(-dt * 10),
				);
			});

			standTilt.position.y = 0.14 + focusProgress * 0.03 + Math.sin(elapsed * 2) * 0.008;
			updateCarRig(stationCar, 0, 0, 0.15, dt);
		},
	};
}
