import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getSedanGlbBuffer } from "../hero/scene/hero-preload";

const SHARED_GEO_FLAG = "sharedSedanGeo";
const SHARED_TEX_FLAG = "sharedSedanTex";
const TEXTURE_SLOTS = [
	"map",
	"normalMap",
	"roughnessMap",
	"metalnessMap",
	"aoMap",
	"emissiveMap",
	"alphaMap",
] as const;

let decodedTemplatePromise: Promise<THREE.Group> | null = null;

export function isSharedSedanGeometry(geo: THREE.BufferGeometry): boolean {
	return Boolean(geo.userData[SHARED_GEO_FLAG]);
}

export function disposeMaterialIfOwned(mat: THREE.Material): void {
	const rec = mat as unknown as Record<string, unknown>;
	for (const slot of TEXTURE_SLOTS) {
		const tex = rec[slot];
		if (tex instanceof THREE.Texture && !tex.userData[SHARED_TEX_FLAG]) {
			tex.dispose();
		}
	}
	mat.dispose();
}

function markSharedResources(root: THREE.Object3D): void {
	root.traverse((obj) => {
		if (!(obj instanceof THREE.Mesh)) return;
		if (obj.geometry) {
			obj.geometry.userData[SHARED_GEO_FLAG] = true;
		}
		const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
		for (const m of mats) {
			if (!m) continue;
			const rec = m as unknown as Record<string, unknown>;
			for (const slot of TEXTURE_SLOTS) {
				const tex = rec[slot];
				if (tex instanceof THREE.Texture) {
					tex.userData[SHARED_TEX_FLAG] = true;
				}
			}
		}
	});
}

function getDecodedSedanTemplate(): Promise<THREE.Group> {
	if (!decodedTemplatePromise) {
		decodedTemplatePromise = (async () => {
			const draco = new DRACOLoader();
			draco.setDecoderPath("/draco/");
			draco.setWorkerLimit(Math.min(2, navigator.hardwareConcurrency || 2));
			draco.preload();
			const loader = new GLTFLoader();
			loader.setDRACOLoader(draco);
			try {
				const buffer = await getSedanGlbBuffer();
				const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
					loader.parse(buffer.slice(0), "/models/", resolve, reject);
				});
				markSharedResources(gltf.scene);
				return gltf.scene;
			} catch (err) {
				decodedTemplatePromise = null;
				throw err;
			} finally {
				draco.dispose();
			}
		})();
	}
	return decodedTemplatePromise;
}

export function preloadDecodedSedanTemplate(): Promise<THREE.Group> {
	return getDecodedSedanTemplate();
}

export async function cloneDecodedSedanScene(): Promise<THREE.Group> {
	const template = await getDecodedSedanTemplate();
	const clone = template.clone(true);
	const matCache = new Map<THREE.Material, THREE.Material>();

	const cloneMat = (m: THREE.Material): THREE.Material => {
		let next = matCache.get(m);
		if (!next) {
			next = m.clone();
			matCache.set(m, next);
		}
		return next;
	};

	clone.traverse((obj) => {
		if (!(obj instanceof THREE.Mesh)) return;
		if (Array.isArray(obj.material)) {
			obj.material = obj.material.map(cloneMat);
		} else if (obj.material) {
			obj.material = cloneMat(obj.material);
		}
	});
	return clone;
}
