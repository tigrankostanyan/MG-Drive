import * as THREE from "three";
import { createLiveryTextures } from "../../hero/scene/livery-textures";
import {
	createDrivingSchoolRoofSign,
	createLicensePlateMesh,
} from "../../hero/scene/training-car-props";
import {
	cloneDecodedSedanScene,
	disposeMaterialIfOwned,
	isSharedSedanGeometry,
} from "../../scene-shared/sedan-glb-cache";
import {
	createSharedSedanTrimMaterials,
	tuneStandardSedanMaterial,
} from "../../scene-shared/sedan-livery-shader";
import type { DisposableTracker } from "./disposal";
import { trackObjectResources } from "./sedan-template-helpers";

export const BASE_SEDAN_LENGTH = 4.65;

export interface RealisticSedanTemplate {
	normalizedScene: THREE.Group;
	wheelRadius: number;
	frontPlateProto: THREE.Group;
	rearPlateProto: THREE.Group;
	roofSignProto: THREE.Group;
	roofTopY: number;
	hoodTex: THREE.CanvasTexture;
	sideTex: THREE.CanvasTexture;
	roofTex: THREE.CanvasTexture;
	sharedGlass: THREE.MeshPhysicalMaterial;
	sharedLensGlass: THREE.MeshPhysicalMaterial;
	headlightGlow: THREE.MeshStandardMaterial;
	taillightGlow: THREE.MeshStandardMaterial;
	chromeMat: THREE.MeshStandardMaterial;
	darkAlloyMat: THREE.MeshStandardMaterial;
}

export async function loadRealisticSedanTemplate(
	tracker: DisposableTracker,
): Promise<RealisticSedanTemplate> {
	const gltfScene = await cloneDecodedSedanScene();

	const orient = new THREE.Group();
	orient.add(gltfScene);
	orient.updateMatrixWorld(true);

	const size0 = new THREE.Box3().setFromObject(orient).getSize(new THREE.Vector3());
	if (size0.x > size0.z) {
		orient.rotation.y = Math.PI / 2;
		orient.updateMatrixWorld(true);
	}

	let frontMesh: THREE.Object3D | null = null;
	let rearMesh: THREE.Object3D | null = null;
	orient.traverse((o) => {
		const n = o.name.toLowerCase();
		if (!frontMesh && n.includes("qiandadeng_headlight_glass")) frontMesh = o;
		if (!rearMesh && n.includes("weideng_glass")) rearMesh = o;
	});
	if (frontMesh && rearMesh) {
		const zFront = new THREE.Box3().setFromObject(frontMesh).getCenter(new THREE.Vector3()).z;
		const zRear = new THREE.Box3().setFromObject(rearMesh).getCenter(new THREE.Vector3()).z;
		if (zFront < zRear) {
			orient.rotation.y += Math.PI;
			orient.updateMatrixWorld(true);
		}
	}

	const size1 = new THREE.Box3().setFromObject(orient).getSize(new THREE.Vector3());
	orient.scale.setScalar(BASE_SEDAN_LENGTH / Math.max(size1.z, 0.001));
	orient.updateMatrixWorld(true);

	const box1 = new THREE.Box3().setFromObject(orient);
	const center1 = box1.getCenter(new THREE.Vector3());
	orient.position.set(-center1.x, -box1.min.y, -center1.z);
	orient.updateMatrixWorld(true);

	const livery = createLiveryTextures();
	const hoodTex = tracker.trackTex(livery.hoodTex);
	const sideTex = tracker.trackTex(livery.sideTex);
	const roofTex = tracker.trackTex(livery.roofTex);

	const trim = createSharedSedanTrimMaterials({
		headlightEmissive: 0.45,
		taillightEmissive: 0.45,
		glassEnv: 1.55,
	});
	tracker.trackMat(trim.sharedGlass);
	tracker.trackMat(trim.sharedLensGlass);
	tracker.trackMat(trim.headlightGlow);
	tracker.trackMat(trim.taillightGlow);
	tracker.trackMat(trim.chromeMat);
	tracker.trackMat(trim.darkAlloyMat);

	const normalizedScene = new THREE.Group();
	normalizedScene.add(orient);
	normalizedScene.updateMatrixWorld(true);

	let frontPlateBox: THREE.Box3 | null = null;
	let rearPlateBox: THREE.Box3 | null = null;
	const wheelMeshesA: THREE.Mesh[] = [];
	const wheelMeshesB: THREE.Mesh[] = [];
	const replacedMats = new Set<THREE.Material>();
	const retainedMats = new Set<THREE.Material>();

	orient.traverse((obj) => {
		if (!(obj instanceof THREE.Mesh)) return;
		const meshName = obj.name.toLowerCase();
		if (obj.geometry && !isSharedSedanGeometry(obj.geometry)) {
			tracker.trackGeo(obj.geometry);
		}

		if (meshName.includes("qian_chepai")) {
			frontPlateBox = new THREE.Box3().setFromObject(obj);
			obj.visible = false;
			return;
		}
		if (meshName.includes("trunk_map_c_chepai")) {
			rearPlateBox = new THREE.Box3().setFromObject(obj);
			obj.visible = false;
			return;
		}
		if (meshName.startsWith("hub_") && (meshName.includes("_a_") || meshName.endsWith("_a"))) {
			wheelMeshesA.push(obj);
		} else if (
			meshName.startsWith("hub_") &&
			(meshName.includes("_b_") || meshName.endsWith("_b"))
		) {
			wheelMeshesB.push(obj);
		}

		const isLens = meshName.includes("light_glass");
		const list = Array.isArray(obj.material) ? obj.material : [obj.material];
		const out = list.map((m: THREE.Material) => {
			const matName = m.name.toLowerCase();
			if (
				matName === "carpaint" ||
				meshName.includes("_carpaint") ||
				meshName.includes("car_body_top")
			) {
				obj.userData["isCarPaint"] = true;
				obj.castShadow = true;
				obj.receiveShadow = true;
				return m;
			}
			if (isLens) {
				obj.castShadow = false;
				obj.receiveShadow = false;
				return trim.sharedLensGlass;
			}
			if (
				meshName.includes("_windows") ||
				meshName.includes("_d_glass") ||
				meshName.includes("glass_windows")
			) {
				obj.castShadow = false;
				obj.receiveShadow = false;
				return trim.sharedGlass;
			}
			if (meshName.includes("qiandadeng_headlight_metal")) {
				obj.castShadow = false;
				return trim.headlightGlow;
			}
			if (meshName.includes("weideng_red_plastic") || meshName.includes("red_plas")) {
				obj.castShadow = false;
				return trim.taillightGlow;
			}
			if (meshName.includes("hub_metal_")) {
				obj.castShadow = false;
				return trim.chromeMat;
			}
			if (meshName.includes("hub_black_metal")) {
				obj.castShadow = false;
				return trim.darkAlloyMat;
			}
			tracker.trackMat(m);
			retainedMats.add(m);
			if (m instanceof THREE.MeshStandardMaterial) {
				obj.castShadow = tuneStandardSedanMaterial(m, matName, meshName) === "tire";
			}
			return m;
		});

		for (let i = 0; i < list.length; i++) {
			const orig = list[i];
			if (orig && orig !== out[i]) replacedMats.add(orig);
		}
		obj.material = Array.isArray(obj.material) ? out : (out[0] as THREE.Material);
	});

	for (const m of replacedMats) {
		if (!retainedMats.has(m)) disposeMaterialIfOwned(m);
	}

	let wheelRadius = 0.34;
	for (const list of [wheelMeshesA, wheelMeshesB]) {
		if (list.length === 0) continue;
		const wb = new THREE.Box3();
		for (const m of list) wb.union(new THREE.Box3().setFromObject(m));
		const wc = wb.getCenter(new THREE.Vector3());
		const ws = wb.getSize(new THREE.Vector3());
		if (ws.y > 0.2) wheelRadius = ws.y / 2;

		const axlePivot = new THREE.Group();
		axlePivot.userData["isWheelAxle"] = true;
		axlePivot.position.set(0, wc.y, wc.z);
		normalizedScene.add(axlePivot);
		normalizedScene.updateMatrixWorld(true);
		for (const m of list) axlePivot.attach(m);
	}

	const overallBox = new THREE.Box3().setFromObject(normalizedScene);

	const frontPlateW = frontPlateBox
		? Math.max(0.46, Math.min(0.6, (frontPlateBox as THREE.Box3).getSize(new THREE.Vector3()).x))
		: 0.52;
	const frontPlateProto = createLicensePlateMesh(frontPlateW, frontPlateW * 0.24);
	if (frontPlateBox) {
		const b = frontPlateBox as THREE.Box3;
		const c = b.getCenter(new THREE.Vector3());
		frontPlateProto.position.set(c.x, c.y, b.max.z + 0.008);
	} else {
		frontPlateProto.position.set(0, 0.44, overallBox.max.z + 0.01);
	}
	trackObjectResources(frontPlateProto, tracker);

	const rearPlateW = rearPlateBox
		? Math.max(0.46, Math.min(0.6, (rearPlateBox as THREE.Box3).getSize(new THREE.Vector3()).x))
		: 0.52;
	const rearPlateProto = createLicensePlateMesh(rearPlateW, rearPlateW * 0.24);
	rearPlateProto.rotation.y = Math.PI;
	if (rearPlateBox) {
		const b = rearPlateBox as THREE.Box3;
		const c = b.getCenter(new THREE.Vector3());
		rearPlateProto.position.set(c.x, c.y, b.min.z - 0.008);
	} else {
		rearPlateProto.position.set(0, 0.64, overallBox.min.z - 0.01);
	}
	trackObjectResources(rearPlateProto, tracker);

	const roofSignProto = createDrivingSchoolRoofSign().group;
	roofSignProto.scale.setScalar(1.32);
	roofSignProto.position.set(0, overallBox.max.y - 0.015, -0.18);
	trackObjectResources(roofSignProto, tracker);

	return {
		normalizedScene,
		wheelRadius,
		frontPlateProto,
		rearPlateProto,
		roofSignProto,
		roofTopY: overallBox.max.y,
		hoodTex,
		sideTex,
		roofTex,
		...trim,
	};
}
