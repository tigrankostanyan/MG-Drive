import * as THREE from "three";
import {
	cloneDecodedSedanScene,
	disposeMaterialIfOwned,
	isSharedSedanGeometry,
} from "../../scene-shared/sedan-glb-cache";
import { applyPaint, upgradeSedanMaterials } from "./rig-materials";
import { createArmenianPlateTexture, createLicensePlateMesh } from "./training-car-props";
import type { CarModelHandles, PaintVariant } from "./types";

export type { PaintVariant };
export { applyPaint };

const CAR_LENGTH = 4.65;

function radialTexture(size: number, stops: [number, string][]): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
		for (const [at, color] of stops) g.addColorStop(at, color);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, size, size);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	return tex;
}

export async function loadCarModel(): Promise<CarModelHandles> {
	const gltfScene = await cloneDecodedSedanScene();

	const orient = new THREE.Group();
	orient.add(gltfScene);
	orient.updateMatrixWorld(true);

	const box0 = new THREE.Box3().setFromObject(orient);
	const size0 = box0.getSize(new THREE.Vector3());
	let rotY = 0;
	if (size0.x > size0.z) {
		rotY = Math.PI / 2;
		orient.rotation.y = rotY;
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
			rotY += Math.PI;
			orient.rotation.y = rotY;
			orient.updateMatrixWorld(true);
		}
	}

	const rawLenZ = size0.x > size0.z ? size0.x : size0.z;
	const uniformScale = CAR_LENGTH / Math.max(rawLenZ, 0.001);
	orient.scale.setScalar(uniformScale);
	orient.updateMatrixWorld(true);

	const box1 = new THREE.Box3().setFromObject(orient);
	const center1 = box1.getCenter(new THREE.Vector3());
	orient.position.set(-center1.x, -box1.min.y, -center1.z);
	orient.updateMatrixWorld(true);

	const upgraded = upgradeSedanMaterials(orient);

	const carRoot = new THREE.Group();
	carRoot.add(orient);
	carRoot.updateMatrixWorld(true);

	let frontPlateBox: THREE.Box3 | null = null;
	let rearPlateBox: THREE.Box3 | null = null;
	const wheelMeshesA: THREE.Mesh[] = [];
	const wheelMeshesB: THREE.Mesh[] = [];
	const wheelSet = new Set<THREE.Mesh>();

	orient.traverse((obj) => {
		if (!(obj instanceof THREE.Mesh)) return;
		const n = obj.name.toLowerCase();
		if (n.includes("qian_chepai")) {
			frontPlateBox = new THREE.Box3().setFromObject(obj);
			obj.visible = false;
			return;
		}
		if (n.includes("trunk_map_c_chepai")) {
			rearPlateBox = new THREE.Box3().setFromObject(obj);
			obj.visible = false;
			return;
		}
		if (n.startsWith("hub_") && (n.includes("_a_") || n.endsWith("_a"))) {
			wheelMeshesA.push(obj);
			wheelSet.add(obj);
		} else if (n.startsWith("hub_") && (n.includes("_b_") || n.endsWith("_b"))) {
			wheelMeshesB.push(obj);
			wheelSet.add(obj);
		}
	});

	const wheelAxles: THREE.Group[] = [];
	let wheelRadius = 0.34;
	for (const list of [wheelMeshesA, wheelMeshesB]) {
		if (list.length === 0) continue;
		const wb = new THREE.Box3();
		for (const m of list) wb.union(new THREE.Box3().setFromObject(m));
		const wc = wb.getCenter(new THREE.Vector3());
		const ws = wb.getSize(new THREE.Vector3());
		if (ws.y > 0.2) wheelRadius = ws.y / 2;

		const axlePivot = new THREE.Group();
		axlePivot.position.set(0, wc.y, wc.z);
		carRoot.add(axlePivot);
		carRoot.updateMatrixWorld(true);
		for (const m of list) {
			axlePivot.attach(m);
		}
		wheelAxles.push(axlePivot);
	}

	// Freeze static sub-meshes so Three.js skips 100+ matrix updates every frame.
	orient.traverse((obj) => {
		if (obj instanceof THREE.Mesh && !wheelSet.has(obj)) {
			obj.matrixAutoUpdate = false;
			obj.updateMatrix();
		}
	});

	const plateTex = createArmenianPlateTexture();
	const frontPlateW = frontPlateBox
		? Math.max(0.46, Math.min(0.6, (frontPlateBox as THREE.Box3).getSize(new THREE.Vector3()).x))
		: 0.52;
	const frontPlate = createLicensePlateMesh(frontPlateW, frontPlateW * 0.24, plateTex);
	if (frontPlateBox) {
		const b = frontPlateBox as THREE.Box3;
		const c = b.getCenter(new THREE.Vector3());
		frontPlate.position.set(c.x, c.y, b.max.z + 0.008);
	} else {
		frontPlate.position.set(0, 0.44, box1.max.z - center1.z + 0.01);
	}
	carRoot.add(frontPlate);

	const rearPlateW = rearPlateBox
		? Math.max(0.46, Math.min(0.6, (rearPlateBox as THREE.Box3).getSize(new THREE.Vector3()).x))
		: 0.52;
	const rearPlate = createLicensePlateMesh(rearPlateW, rearPlateW * 0.24, plateTex);
	rearPlate.rotation.y = Math.PI;
	if (rearPlateBox) {
		const b = rearPlateBox as THREE.Box3;
		const c = b.getCenter(new THREE.Vector3());
		rearPlate.position.set(c.x, c.y, b.min.z - 0.008);
	} else {
		rearPlate.position.set(0, 0.64, box1.min.z - center1.z - 0.01);
	}
	carRoot.add(rearPlate);

	const pivotGroup = new THREE.Group();
	const carGroup = new THREE.Group();
	carGroup.add(carRoot);
	pivotGroup.add(carGroup);

	const shadowTex = radialTexture(128, [
		[0, "rgba(10, 16, 28, 0.72)"],
		[0.48, "rgba(10, 16, 28, 0.42)"],
		[0.8, "rgba(10, 16, 28, 0.10)"],
		[1, "rgba(10, 16, 28, 0)"],
	]);
	const shadowMat = new THREE.MeshBasicMaterial({
		map: shadowTex,
		transparent: true,
		depthWrite: false,
	});
	const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 5.45), shadowMat);
	shadowMesh.rotation.x = -Math.PI / 2;
	shadowMesh.position.y = 0.008;
	shadowMesh.renderOrder = 2;
	pivotGroup.add(shadowMesh);

	const dispose = () => {
		const geos = new Set<THREE.BufferGeometry>();
		const mats = new Set<THREE.Material>();
		pivotGroup.traverse((obj) => {
			if (obj instanceof THREE.Mesh) {
				if (obj.geometry && !isSharedSedanGeometry(obj.geometry)) {
					geos.add(obj.geometry);
				}
				const list = Array.isArray(obj.material) ? obj.material : [obj.material];
				for (const m of list) {
					if (m) mats.add(m);
				}
			}
		});
		for (const g of geos) g.dispose();
		for (const m of mats) disposeMaterialIfOwned(m);
		plateTex.dispose();
		shadowTex.dispose();
		upgraded.dispose();
	};

	return {
		pivotGroup,
		carGroup,
		shadowMat,
		paintMats: upgraded.paintMats,
		carInvMatrixUniform: upgraded.carInvMatrixUniform,
		headlightMats: upgraded.headlightMats,
		taillightMats: upgraded.taillightMats,
		wheelAxles,
		wheelRadius,
		dispose,
	};
}
