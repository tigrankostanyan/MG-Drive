import * as THREE from "three";
import { WORLD_Y } from "../steps-config";
import { createModularCar, type ModularCarRig, updateCarRig } from "./car-factory";
import { createMiniaturePerson, updatePersonAnimation } from "./character-factory";
import type { DisposableTracker } from "./disposal";
import { createRegistrationScreen } from "./textures-ui";
import { createPlainAsphaltMaterialTextures } from "./textures-world";

export interface StationUpdater {
	update: (elapsed: number, dt: number, focusProgress: number) => void;
	cars: ModularCarRig[];
}

export function buildRegisterStation(
	scene: THREE.Scene,
	tracker: DisposableTracker,
): StationUpdater {
	const root = new THREE.Group();
	scene.add(root);

	// Giant straight-on 3D registration smartphone kiosk facing +Z
	const phoneGroup = new THREE.Group();
	phoneGroup.position.set(7.4, WORLD_Y.padSurface, 4.9);
	phoneGroup.rotation.y = 0;
	root.add(phoneGroup);

	const phoneChassisGeo = tracker.trackGeo(new THREE.BoxGeometry(1.84, 3.22, 0.16));
	const chassisMat = tracker.trackMat(
		new THREE.MeshPhysicalMaterial({
			color: 0x1e293b,
			roughness: 0.25,
			metalness: 0.72,
			clearcoat: 0.85,
		}),
	);
	const chassis = new THREE.Mesh(phoneChassisGeo, chassisMat);
	chassis.position.y = 1.66;
	chassis.castShadow = true;
	chassis.receiveShadow = true;
	phoneGroup.add(chassis);

	// Pedestal base + glowing accent ring cleanly grounded at padSurface
	const baseGeo = tracker.trackGeo(new THREE.CylinderGeometry(1.05, 1.15, 0.08, 32));
	const baseMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 }),
	);
	const baseMesh = new THREE.Mesh(baseGeo, baseMat);
	baseMesh.position.y = 0.04;
	baseMesh.receiveShadow = true;
	phoneGroup.add(baseMesh);

	const ringGeo = tracker.trackGeo(new THREE.RingGeometry(0.95, 1.08, 40));
	const ringMat = tracker.trackMat(
		new THREE.MeshBasicMaterial({
			color: 0x3b82f6,
			transparent: true,
			opacity: 0.45,
			side: THREE.DoubleSide,
		}),
	);
	const ringMesh = new THREE.Mesh(ringGeo, ringMat);
	ringMesh.rotation.x = -Math.PI / 2;
	ringMesh.position.y = 0.086;
	phoneGroup.add(ringMesh);

	const regScreen = createRegistrationScreen(tracker);
	const screenGeo = tracker.trackGeo(new THREE.PlaneGeometry(1.68, 2.94));
	const screenMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			map: regScreen.texture,
			emissiveMap: regScreen.texture,
			emissive: 0xffffff,
			emissiveIntensity: 0.34,
			roughness: 0.18,
			metalness: 0.05,
		}),
	);
	const screenMesh = new THREE.Mesh(screenGeo, screenMat);
	screenMesh.position.set(0, 1.66, 0.085);
	phoneGroup.add(screenMesh);

	// Secondary self-service terminal
	const kioskGroup = new THREE.Group();
	kioskGroup.position.set(5.6, WORLD_Y.padSurface, 5.8);
	kioskGroup.rotation.y = 0.35;
	root.add(kioskGroup);

	const kioskBodyGeo = tracker.trackGeo(new THREE.BoxGeometry(0.54, 1.18, 0.34));
	const whiteMetalMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.15 }),
	);
	const kioskBody = new THREE.Mesh(kioskBodyGeo, whiteMetalMat);
	kioskBody.position.y = 0.59;
	kioskBody.castShadow = true;
	kioskGroup.add(kioskBody);

	const kioskDisplayGeo = tracker.trackGeo(new THREE.PlaneGeometry(0.4, 0.3));
	const kioskDisplayMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			color: 0x60a5fa,
			emissive: 0x2563eb,
			emissiveIntensity: 0.75,
			roughness: 0.2,
		}),
	);
	const kioskDisplay = new THREE.Mesh(kioskDisplayGeo, kioskDisplayMat);
	kioskDisplay.position.set(0, 0.92, 0.214);
	kioskDisplay.rotation.x = -0.25;
	kioskGroup.add(kioskDisplay);

	// Dedicated dark mineral asphalt parking bay on the right side of Pad 1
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
	const bayMesh = new THREE.Mesh(tracker.trackGeo(new THREE.PlaneGeometry(2.3, 3.6)), bayMat);
	bayMesh.rotation.x = -Math.PI / 2;
	bayMesh.position.set(10.75, WORLD_Y.bayAsphalt, 6.15);
	bayMesh.receiveShadow = true;
	root.add(bayMesh);

	const lineMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			color: 0xf8fafc,
			roughness: 0.7,
			polygonOffset: true,
			polygonOffsetFactor: -2,
			polygonOffsetUnits: -2,
		}),
	);
	const sideStripeGeo = tracker.trackGeo(new THREE.PlaneGeometry(0.08, 3.4));
	for (const sx of [9.7, 11.8]) {
		const stripe = new THREE.Mesh(sideStripeGeo, lineMat);
		stripe.rotation.x = -Math.PI / 2;
		stripe.position.set(sx, WORLD_Y.bayAsphalt + 0.002, 6.15);
		root.add(stripe);
	}

	// Realistic MG Drive training sedan parked cleanly inside the bay
	const trainingCar = createModularCar(
		{ bodyColor: 0xffffff, hasRoofSign: true, hasLivery: true, scale: 1.0 },
		tracker,
	);
	trainingCar.root.position.set(10.75, WORLD_Y.carOnPad, 6.15);
	trainingCar.root.rotation.y = -0.32;
	root.add(trainingCar.root);

	// Miniature articulated visitors strictly clear of pedestal and parked car
	const walker = createMiniaturePerson(
		{ shirtColor: 0x2563eb, pantsColor: 0x1e293b, phaseOffset: 0.4 },
		tracker,
	);
	root.add(walker.root);

	const guestA = createMiniaturePerson(
		{ shirtColor: 0xf97316, pantsColor: 0x334155, phaseOffset: 1.5 },
		tracker,
	);
	guestA.root.position.set(6.1, WORLD_Y.padSurface, 6.6);
	guestA.root.rotation.y = -0.3;
	root.add(guestA.root);

	const guestB = createMiniaturePerson(
		{ shirtColor: 0x0ea5e9, pantsColor: 0x0f172a, phaseOffset: 2.8 },
		tracker,
	);
	guestB.root.position.set(8.7, WORLD_Y.padSurface, 5.9);
	guestB.root.rotation.y = 0.6;
	root.add(guestB.root);

	return {
		cars: [trainingCar],
		update: (elapsed: number, dt: number, focusProgress: number) => {
			if (focusProgress > 0.02) {
				regScreen.update(focusProgress, elapsed);
			}

			ringMat.opacity = 0.32 + 0.25 * (0.5 + 0.5 * Math.sin(elapsed * 2.8));
			kioskDisplayMat.emissiveIntensity = 0.65 + 0.3 * Math.sin(elapsed * 3.1);

			const walkPhase = elapsed * 0.45;
			const wx = 7.0 + Math.sin(walkPhase) * 1.1;
			walker.root.position.set(wx, WORLD_Y.padSurface, 7.35);
			walker.root.rotation.y = Math.cos(walkPhase) > 0 ? Math.PI / 2 : -Math.PI / 2;
			updatePersonAnimation(walker, elapsed, "walk", 0.9);

			updatePersonAnimation(guestA, elapsed, "gesture", 0.85);
			updatePersonAnimation(guestB, elapsed, "idle", 1);

			const wheelIdle = focusProgress > 0.15 ? Math.sin(elapsed * 1.4) * 0.12 : 0;
			updateCarRig(trainingCar, 0, wheelIdle, focusProgress > 0.4 ? 0.35 : 0.1, dt);
		},
	};
}
