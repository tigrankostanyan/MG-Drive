import * as THREE from "three";
import { MOTION_CONFIG, WORLD_Y } from "../steps-config";
import { createModularCar, type ModularCarRig, updateCarRig } from "./car-factory";
import { createMiniaturePerson, updatePersonAnimation } from "./character-factory";
import { createRoundedRectShape } from "./diorama-geometry";
import type { DisposableTracker } from "./disposal";
import {
	buildPracticeGantryAndProps,
	buildStadiumTrackCurve,
	buildTrackSurfaceMesh,
	buildTrafficLight,
} from "./practice-track-props";
import type { StationUpdater } from "./station-register";
import { createAsphaltMaterialTextures } from "./textures-world";

const _pos = new THREE.Vector3();
const _tang = new THREE.Vector3();
const _nextTang = new THREE.Vector3();
const _probeA = new THREE.Vector3();
const _probeB = new THREE.Vector3();

function placeCarOnCurve(
	car: ModularCarRig,
	curve: THREE.CatmullRomCurve3,
	t: number,
	curveLength: number,
	prevT: number,
	dt: number,
	brakeIntensity: number,
): number {
	const wrappedT = ((t % 1) + 1) % 1;
	curve.getPointAt(wrappedT, _pos);
	curve.getTangentAt(wrappedT, _tang).normalize();
	curve.getTangentAt((wrappedT + 0.02) % 1, _nextTang).normalize();

	car.root.position.set(_pos.x, WORLD_Y.carOnPad, _pos.z);
	car.root.rotation.y = Math.atan2(_tang.x, _tang.z);

	const turnCross = _tang.x * _nextTang.z - _tang.z * _nextTang.x;
	let deltaT = wrappedT - prevT;
	if (deltaT < -0.5) deltaT += 1;
	if (deltaT > 0.5) deltaT -= 1;

	updateCarRig(car, deltaT * curveLength, -turnCross * 3.8, brakeIntensity, dt);
	return wrappedT;
}

export function buildPracticeStation(
	scene: THREE.Scene,
	tracker: DisposableTracker,
): StationUpdater {
	const root = new THREE.Group();
	scene.add(root);

	const ovalCurve = buildStadiumTrackCurve();
	const ovalLength = ovalCurve.getLength();

	const trackTex = createAsphaltMaterialTextures(tracker);
	trackTex.map.repeat.set(1, 14);
	trackTex.roughnessMap.repeat.set(1, 14);
	const trackMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: trackTex.map,
			roughnessMap: trackTex.roughnessMap,
			roughness: 0.88,
			metalness: 0.05,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1,
		}),
	);
	root.add(buildTrackSurfaceMesh(ovalCurve, 1.85, 160, trackMat, tracker));

	const markingMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			color: 0xf8fafc,
			roughness: 0.72,
			polygonOffset: true,
			polygonOffsetFactor: -2,
			polygonOffsetUnits: -2,
		}),
	);
	const crosswalkGeo = tracker.trackGeo(new THREE.PlaneGeometry(0.2, 1.48));
	for (let i = -2; i <= 2; i++) {
		const stripe = new THREE.Mesh(crosswalkGeo, markingMat);
		stripe.rotation.x = -Math.PI / 2;
		stripe.position.set(-5.2 + i * 0.36, WORLD_Y.roadMarking, 4.85);
		root.add(stripe);
	}
	const stopBar = new THREE.Mesh(tracker.trackGeo(new THREE.PlaneGeometry(0.14, 1.56)), markingMat);
	stopBar.rotation.x = -Math.PI / 2;
	stopBar.position.set(-3.7, WORLD_Y.roadMarking, 4.85);
	root.add(stopBar);

	const islandShape = createRoundedRectShape(4.0, 1.8, 0.55);
	const islandGeo = tracker.trackGeo(
		new THREE.ExtrudeGeometry(islandShape, {
			depth: 0.08,
			bevelEnabled: false,
			curveSegments: 12,
		}),
	);
	islandGeo.rotateX(-Math.PI / 2);
	const islandMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68 }),
	);
	const island = new THREE.Mesh(islandGeo, islandMat);
	island.position.set(-5.2, WORLD_Y.padSurface, 2.2);
	island.receiveShadow = true;
	island.castShadow = true;
	root.add(island);

	buildPracticeGantryAndProps(root, tracker);

	const lightA = buildTrafficLight(-3.45, WORLD_Y.islandTop, 2.9, 0, root, tracker);
	const lightB = buildTrafficLight(-6.95, WORLD_Y.islandTop, 1.5, Math.PI, root, tracker);

	const carA = createModularCar(
		{ bodyColor: 0xffffff, hasRoofSign: true, hasLivery: true, scale: 0.84 },
		tracker,
	);
	const carB = createModularCar(
		{ bodyColor: 0xf8fafc, hasRoofSign: true, hasLivery: true, scale: 0.84 },
		tracker,
	);
	root.add(carA.root, carB.root);

	const instructorA = createMiniaturePerson(
		{ shirtColor: 0x1d4ed8, pantsColor: 0x0f172a, phaseOffset: 0.3 },
		tracker,
	);
	instructorA.root.position.set(-5.8, WORLD_Y.islandTop, 2.2);
	instructorA.root.rotation.y = 0.4;

	const instructorB = createMiniaturePerson(
		{ shirtColor: 0x2563eb, pantsColor: 0x1e293b, phaseOffset: 1.7 },
		tracker,
	);
	instructorB.root.position.set(-4.6, WORLD_Y.islandTop, 2.2);
	instructorB.root.rotation.y = -0.45;

	const pedA = createMiniaturePerson(
		{ shirtColor: 0xf97316, pantsColor: 0x334155, phaseOffset: 0.8 },
		tracker,
	);
	const pedB = createMiniaturePerson(
		{ shirtColor: 0x14b8a6, pantsColor: 0x1e293b, phaseOffset: 2.4 },
		tracker,
	);
	root.add(instructorA.root, instructorB.root, pedA.root, pedB.root);

	let trackPhaseA = 0.08;
	let trackPhaseB = 0.58;
	let speedScaleA = 1.0;
	let speedScaleB = 1.0;
	let prevTA = 0.08;
	let prevTB = 0.58;
	const lights = [lightA, lightB];

	return {
		cars: [carA, carB],
		update: (elapsed: number, dt: number, focusProgress: number) => {
			const cycle = (elapsed * MOTION_CONFIG.trafficCycleSpeed + focusProgress * 1.4) % 3;
			const isGreen = cycle < 1.55;
			const isAmber = cycle >= 1.55 && cycle < 2.05;
			const isRed = cycle >= 2.05;

			for (const tl of lights) {
				tl.greenMat.emissiveIntensity = isGreen ? 1.8 : 0.12;
				tl.amberMat.emissiveIntensity = isAmber ? 1.8 : 0.12;
				tl.redMat.emissiveIntensity = isRed ? 1.8 : 0.12;
			}

			ovalCurve.getPointAt(trackPhaseA, _probeA);
			ovalCurve.getPointAt(trackPhaseB, _probeB);
			const yieldA = isRed && _probeA.z > 4.2 && _probeA.x > -2.8 && _probeA.x < -1.8;
			const yieldB = isRed && _probeB.z > 4.2 && _probeB.x > -2.8 && _probeB.x < -1.8;
			const cruiseScale = 1.0 + focusProgress * 0.35;
			const lerpAlpha = 1 - Math.exp(-dt * 8);

			speedScaleA = THREE.MathUtils.lerp(speedScaleA, yieldA ? 0.0 : cruiseScale, lerpAlpha);
			speedScaleB = THREE.MathUtils.lerp(speedScaleB, yieldB ? 0.0 : cruiseScale, lerpAlpha);

			trackPhaseA = (trackPhaseA + dt * MOTION_CONFIG.carCruiseSpeed * speedScaleA) % 1;
			trackPhaseB = (trackPhaseB + dt * MOTION_CONFIG.carCruiseSpeed * speedScaleB) % 1;

			prevTA = placeCarOnCurve(
				carA,
				ovalCurve,
				trackPhaseA,
				ovalLength,
				prevTA,
				dt,
				yieldA ? 1.0 : 0.12,
			);
			prevTB = placeCarOnCurve(
				carB,
				ovalCurve,
				trackPhaseB,
				ovalLength,
				prevTB,
				dt,
				yieldB ? 1.0 : 0.12,
			);

			updatePersonAnimation(instructorA, elapsed, "gesture", 0.9);
			updatePersonAnimation(instructorB, elapsed, "gesture", 0.8);

			const walkX = -5.2 + Math.sin(elapsed * 0.45) * 2.6;
			pedA.root.position.set(walkX, WORLD_Y.padSurface, 6.22);
			pedA.root.rotation.y = Math.cos(elapsed * 0.45) > 0 ? Math.PI / 2 : -Math.PI / 2;
			updatePersonAnimation(pedA, elapsed, "walk", 0.85);

			const walkBX = -5.2 - Math.cos(elapsed * 0.38) * 2.4;
			pedB.root.position.set(walkBX, WORLD_Y.padSurface, 5.72);
			pedB.root.rotation.y = Math.sin(elapsed * 0.38) > 0 ? Math.PI / 2 : -Math.PI / 2;
			updatePersonAnimation(pedB, elapsed, "walk", 0.8);
		},
	};
}
