import * as THREE from "three";
import { MOTION_CONFIG, WORLD_Y } from "../steps-config";
import { createModularCar, updateCarRig } from "./car-factory";
import { createMiniaturePerson, updatePersonAnimation } from "./character-factory";
import type { DisposableTracker } from "./disposal";
import type { StationUpdater } from "./station-register";
import { createDriversLicenseCard } from "./textures-ui";
import {
	createCheckeredTexture,
	createPlainAsphaltMaterialTextures,
	createPodiumNumberTexture,
} from "./textures-world";

export function buildExamStation(scene: THREE.Scene, tracker: DisposableTracker): StationUpdater {
	const root = new THREE.Group();
	scene.add(root);

	// Dedicated dark mineral asphalt finish lane on the right side of Pad 4
	const laneTex = createPlainAsphaltMaterialTextures(tracker, 1, 2);
	const laneMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: laneTex.map,
			roughnessMap: laneTex.roughnessMap,
			roughness: 0.9,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		}),
	);
	const finishLane = new THREE.Mesh(tracker.trackGeo(new THREE.PlaneGeometry(2.4, 4.3)), laneMat);
	finishLane.rotation.x = -Math.PI / 2;
	finishLane.position.set(-6.8, WORLD_Y.bayAsphalt, -7.45);
	finishLane.receiveShadow = true;
	root.add(finishLane);

	// Checkered finish strip painted cleanly across the finish lane
	const finishStripGeo = tracker.trackGeo(new THREE.PlaneGeometry(2.3, 0.72));
	const finishStripMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: createCheckeredTexture(8, 3, tracker),
			roughness: 0.75,
			polygonOffset: true,
			polygonOffsetFactor: -2,
			polygonOffsetUnits: -2,
		}),
	);
	const finishStrip = new THREE.Mesh(finishStripGeo, finishStripMat);
	finishStrip.rotation.x = -Math.PI / 2;
	finishStrip.position.set(-6.8, WORLD_Y.roadMarking, -7.3);
	root.add(finishStrip);

	// Flagpole and checkered flag on Pad 4 left edge.
	const poleMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.25 }),
	);
	const pole = new THREE.Mesh(
		tracker.trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 2.5, 10)),
		poleMat,
	);
	pole.position.set(-12.3, WORLD_Y.padSurface + 1.25, -8.8);
	pole.castShadow = true;
	root.add(pole);

	const flagGeo = tracker.trackGeo(new THREE.PlaneGeometry(1.15, 0.72, 16, 8));
	const flagPosAttr = flagGeo.getAttribute("position") as THREE.BufferAttribute;
	const flagBaseZ = new Float32Array(flagPosAttr.count);
	for (let i = 0; i < flagPosAttr.count; i++) {
		flagBaseZ[i] = flagPosAttr.getZ(i);
	}
	const flagMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: createCheckeredTexture(6, 4, tracker),
			side: THREE.DoubleSide,
			roughness: 0.55,
		}),
	);
	const flagMesh = new THREE.Mesh(flagGeo, flagMat);
	flagMesh.position.set(-11.72, WORLD_Y.padSurface + 2.08, -8.8);
	flagMesh.castShadow = true;
	root.add(flagMesh);

	// 3-tier victory podium + golden trophy cleanly placed left of finish lane
	const podiumGroup = new THREE.Group();
	podiumGroup.position.set(-10.45, WORLD_Y.padSurface, -7.55);
	podiumGroup.rotation.y = 0.12;
	root.add(podiumGroup);

	const podiumMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.08 }),
	);
	const tiers = [
		{ x: -0.68, h: 0.42, num: "2" },
		{ x: 0.0, h: 0.68, num: "1" },
		{ x: 0.68, h: 0.28, num: "3" },
	];
	for (const t of tiers) {
		const box = new THREE.Mesh(tracker.trackGeo(new THREE.BoxGeometry(0.64, t.h, 0.64)), podiumMat);
		box.position.set(t.x, t.h / 2, 0);
		box.castShadow = true;
		box.receiveShadow = true;
		podiumGroup.add(box);

		const badgeSize = Math.min(0.32, t.h - 0.06);
		const badge = new THREE.Mesh(
			tracker.trackGeo(new THREE.PlaneGeometry(badgeSize, badgeSize)),
			tracker.trackMat(
				new THREE.MeshBasicMaterial({ map: createPodiumNumberTexture(t.num, tracker) }),
			),
		);
		badge.position.set(t.x, t.h * 0.52, 0.325);
		podiumGroup.add(badge);
	}

	const goldMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 }),
	);
	const trophyStem = new THREE.Mesh(
		tracker.trackGeo(new THREE.CylinderGeometry(0.05, 0.08, 0.16, 12)),
		goldMat,
	);
	trophyStem.position.set(0, 0.76, 0);
	const trophyCup = new THREE.Mesh(
		tracker.trackGeo(new THREE.CylinderGeometry(0.14, 0.06, 0.2, 14)),
		goldMat,
	);
	trophyCup.position.set(0, 0.92, 0);
	trophyCup.castShadow = true;
	podiumGroup.add(trophyStem, trophyCup);

	const licenseGroup = new THREE.Group();
	licenseGroup.position.set(-9.0, WORLD_Y.padSurface, -9.95);
	licenseGroup.rotation.y = 0;
	root.add(licenseGroup);

	const standPillarGeo = tracker.trackGeo(new THREE.CylinderGeometry(0.065, 0.085, 0.66, 12));
	const standMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.28 }),
	);
	for (const px of [-1.25, 1.25]) {
		const pillar = new THREE.Mesh(standPillarGeo, standMat);
		pillar.position.set(px, 0.33, 0);
		pillar.castShadow = true;
		licenseGroup.add(pillar);
	}

	const licenseCardGroup = new THREE.Group();
	licenseGroup.add(licenseCardGroup);

	const licenseFrame = new THREE.Mesh(
		tracker.trackGeo(new THREE.BoxGeometry(3.7, 2.3, 0.12)),
		tracker.trackMat(
			new THREE.MeshPhysicalMaterial({
				color: 0xffffff,
				roughness: 0.2,
				metalness: 0.15,
				clearcoat: 0.9,
			}),
		),
	);
	licenseFrame.position.y = 1.65;
	licenseFrame.castShadow = true;
	licenseCardGroup.add(licenseFrame);

	const licenseCard = createDriversLicenseCard(tracker);
	const licenseFace = new THREE.Mesh(
		tracker.trackGeo(new THREE.PlaneGeometry(3.56, 2.18)),
		tracker.trackMat(
			new THREE.MeshPhysicalMaterial({
				map: licenseCard.texture,
				emissiveMap: licenseCard.texture,
				emissive: 0xffffff,
				emissiveIntensity: 0.18,
				roughness: 0.16,
				clearcoat: 0.95,
			}),
		),
	);
	licenseFace.position.set(0, 1.65, 0.066);
	licenseCardGroup.add(licenseFace);

	// Realistic MG Drive exam sedan gliding along straight finish lane
	const examCar = createModularCar(
		{ bodyColor: 0xffffff, hasRoofSign: true, hasLivery: true, scale: 0.92 },
		tracker,
	);
	root.add(examCar.root);

	const examPath = new THREE.CatmullRomCurve3([
		new THREE.Vector3(-6.8, WORLD_Y.carOnPad, -5.75),
		new THREE.Vector3(-6.8, WORLD_Y.carOnPad, -6.5),
		new THREE.Vector3(-6.8, WORLD_Y.carOnPad, -7.25),
		new THREE.Vector3(-6.8, WORLD_Y.carOnPad, -7.85),
	]);
	const examPathLength = examPath.getLength();
	let prevCarT = 0.2;

	// Cheering graduates cleanly flanking the podium
	const cheerA = createMiniaturePerson(
		{ shirtColor: 0x2563eb, pantsColor: 0x0f172a, phaseOffset: 0.2 },
		tracker,
	);
	cheerA.root.position.set(-11.55, WORLD_Y.padSurface, -7.45);
	cheerA.root.rotation.y = 0.2;

	const cheerB = createMiniaturePerson(
		{ shirtColor: 0xf59e0b, pantsColor: 0x1e293b, phaseOffset: 1.4 },
		tracker,
	);
	cheerB.root.position.set(-9.35, WORLD_Y.padSurface, -7.5);
	cheerB.root.rotation.y = -0.2;

	const cheerC = createMiniaturePerson(
		{ shirtColor: 0x0ea5e9, pantsColor: 0x0f172a, phaseOffset: 2.3 },
		tracker,
	);
	cheerC.root.position.set(-11.1, WORLD_Y.padSurface, -8.3);
	cheerC.root.rotation.y = 0.3;
	root.add(cheerA.root, cheerB.root, cheerC.root);

	// Celebratory confetti sparks above podium
	const sparkGeo = tracker.trackGeo(new THREE.BoxGeometry(0.07, 0.07, 0.02));
	const sparkColors = [0xf59e0b, 0x3b82f6, 0x22c55e, 0xec4899];
	const sparkMats = sparkColors.map((color) =>
		tracker.trackMat(
			new THREE.MeshBasicMaterial({
				color,
				transparent: true,
				opacity: 0.85,
			}),
		),
	);
	const sparks: { mesh: THREE.Mesh; baseX: number; baseZ: number; offset: number }[] = [];
	for (let i = 0; i < 14; i++) {
		const mat = sparkMats[i % sparkMats.length] ?? sparkMats[0];
		if (!mat) continue;
		const mesh = new THREE.Mesh(sparkGeo, mat);
		const baseX = -10.45 + ((i * 0.73) % 2.4) - 1.2;
		const baseZ = -7.55 + ((i * 0.47) % 1.6) - 0.8;
		root.add(mesh);
		sparks.push({ mesh, baseX, baseZ, offset: i * 0.45 });
	}

	const examCarPt = new THREE.Vector3();
	const examCarTang = new THREE.Vector3();

	return {
		cars: [examCar],
		update: (elapsed: number, dt: number, focusProgress: number) => {
			if (focusProgress > 0.02) {
				for (let i = 0; i < flagPosAttr.count; i++) {
					const fx = flagPosAttr.getX(i);
					const dist = (fx + 0.575) / 1.15;
					const wave = Math.sin(elapsed * MOTION_CONFIG.flagWaveSpeed - dist * 5.2) * 0.1 * dist;
					flagPosAttr.setZ(i, (flagBaseZ[i] ?? 0) + wave);
				}
				flagPosAttr.needsUpdate = true;
				flagGeo.computeVertexNormals();
			}

			licenseCard.update(focusProgress);
			licenseCardGroup.position.y = Math.sin(elapsed * 1.9) * 0.012;

			const targetCarT = 0.15 + focusProgress * 0.82;
			const deltaT = targetCarT - prevCarT;
			prevCarT = targetCarT;
			examPath.getPointAt(targetCarT, examCarPt);
			examPath.getTangentAt(targetCarT, examCarTang).normalize();
			examCar.root.position.set(examCarPt.x, WORLD_Y.carOnPad, examCarPt.z);
			examCar.root.rotation.y = Math.atan2(examCarTang.x, examCarTang.z);
			updateCarRig(examCar, deltaT * examPathLength, 0, focusProgress > 0.85 ? 0.9 : 0.15, dt);

			const cheerIntensity = 0.65 + focusProgress * 0.65;
			updatePersonAnimation(cheerA, elapsed, "cheer", cheerIntensity);
			updatePersonAnimation(cheerB, elapsed, "cheer", cheerIntensity);
			updatePersonAnimation(cheerC, elapsed, "cheer", cheerIntensity);

			trophyCup.rotation.y = elapsed * 0.8;
			for (const s of sparks) {
				const cycle = (elapsed * 0.45 + s.offset) % 1;
				s.mesh.position.set(
					s.baseX + Math.sin(elapsed * 2 + s.offset) * 0.14,
					1.3 + cycle * 1.4,
					s.baseZ + Math.cos(elapsed * 1.8 + s.offset) * 0.14,
				);
				s.mesh.rotation.set(elapsed * 2 + s.offset, elapsed * 3, 0);
				s.mesh.visible = focusProgress > 0.15;
			}
		},
	};
}
