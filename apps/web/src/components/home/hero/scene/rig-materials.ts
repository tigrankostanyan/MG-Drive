import * as THREE from "three";
import { disposeMaterialIfOwned } from "../../scene-shared/sedan-glb-cache";
import {
	attachSedanLiveryShader,
	createSharedSedanTrimMaterials,
	tuneStandardSedanMaterial,
} from "../../scene-shared/sedan-livery-shader";
import { createLiveryTextures } from "./livery-textures";
import type { PaintVariant } from "./types";

const PAINT: Record<
	PaintVariant,
	{
		color: number;
		metalness: number;
		roughness: number;
		clearcoatRoughness: number;
		livery: number;
	}
> = {
	pearl: {
		color: 0xf7faff,
		metalness: 0.18,
		roughness: 0.14,
		clearcoatRoughness: 0.03,
		livery: 1.0,
	},
	blue: { color: 0x1d56c4, metalness: 0.72, roughness: 0.2, clearcoatRoughness: 0.04, livery: 0.0 },
	silver: {
		color: 0xcbd5e1,
		metalness: 0.78,
		roughness: 0.2,
		clearcoatRoughness: 0.04,
		livery: 0.0,
	},
	obsidian: {
		color: 0x1e2430,
		metalness: 0.82,
		roughness: 0.2,
		clearcoatRoughness: 0.035,
		livery: 0.0,
	},
};

export function applyPaint(mats: THREE.MeshPhysicalMaterial[], variant: PaintVariant): void {
	const cfg = PAINT[variant];
	for (const m of mats) {
		m.color.setHex(cfg.color);
		m.metalness = cfg.metalness;
		m.roughness = cfg.roughness;
		m.clearcoatRoughness = cfg.clearcoatRoughness;
		const uniforms = m.userData["liveryUniforms"] as
			| { uLiveryEnabled?: { value: number } }
			| undefined;
		if (uniforms?.uLiveryEnabled) {
			uniforms.uLiveryEnabled.value = cfg.livery;
		}
	}
}

export interface UpgradedMaterials {
	paintMats: THREE.MeshPhysicalMaterial[];
	carInvMatrixUniform: { value: THREE.Matrix4 };
	headlightMats: THREE.MeshStandardMaterial[];
	taillightMats: THREE.MeshStandardMaterial[];
	dispose: () => void;
}

export function upgradeSedanMaterials(model: THREE.Object3D): UpgradedMaterials {
	const carInvMatrixUniform = { value: new THREE.Matrix4() };
	const liveryEnabledUniform = { value: 1.0 };
	const liveryTextures = createLiveryTextures();

	const sharedPaint = new THREE.MeshPhysicalMaterial({
		color: PAINT.pearl.color,
		metalness: PAINT.pearl.metalness,
		roughness: PAINT.pearl.roughness,
		clearcoat: 1.0,
		clearcoatRoughness: PAINT.pearl.clearcoatRoughness,
		envMapIntensity: 1.25,
	});
	sharedPaint.userData["liveryUniforms"] = { uLiveryEnabled: liveryEnabledUniform };
	attachSedanLiveryShader(
		sharedPaint,
		{
			carInvMatrixUniform,
			liveryEnabledUniform,
			hoodTex: liveryTextures.hoodTex,
			sideTex: liveryTextures.sideTex,
			roofTex: liveryTextures.roofTex,
		},
		"mg-sedan-livery-v1",
	);

	const trim = createSharedSedanTrimMaterials({
		headlightEmissive: 0.35,
		taillightEmissive: 0.3,
		glassEnv: 1.65,
	});
	const replacedMats = new Set<THREE.Material>();
	const retainedMats = new Set<THREE.Material>();

	model.traverse((obj) => {
		if (!(obj instanceof THREE.Mesh)) return;
		const meshName = obj.name.toLowerCase();
		if (meshName.includes("houbeixiang_")) {
			obj.visible = false;
			return;
		}
		const isLens = meshName.includes("light_glass");
		const isInterior =
			meshName.includes("neishi_") || meshName.includes("seat_") || meshName.includes("_door_map_");
		const isMajorShadowCaster =
			!isLens &&
			!isInterior &&
			!meshName.includes("windows") &&
			!meshName.includes("_d_glass") &&
			!meshName.includes("mirror") &&
			!meshName.includes("logo") &&
			!meshName.includes("brake_disc") &&
			!meshName.includes("chepai");

		obj.castShadow = isMajorShadowCaster;
		obj.receiveShadow = !isLens && !isInterior;

		const list = Array.isArray(obj.material) ? obj.material : [obj.material];
		const out = list.map((m: THREE.Material) => {
			const matName = m.name.toLowerCase();
			if (
				matName === "carpaint" ||
				meshName.includes("_carpaint") ||
				meshName.includes("car_body_top")
			) {
				return sharedPaint;
			}
			if (isLens) return trim.sharedLensGlass;
			if (
				meshName.includes("_windows") ||
				meshName.includes("_d_glass") ||
				meshName.includes("glass_windows")
			) {
				return trim.sharedGlass;
			}
			if (meshName.includes("qiandadeng_headlight_metal")) return trim.headlightGlow;
			if (meshName.includes("weideng_red_plastic") || meshName.includes("red_plas")) {
				return trim.taillightGlow;
			}
			if (meshName.includes("hub_metal_")) return trim.chromeMat;
			if (meshName.includes("hub_black_metal")) return trim.darkAlloyMat;
			if (m instanceof THREE.MeshStandardMaterial) {
				tuneStandardSedanMaterial(m, matName, meshName);
			}
			retainedMats.add(m);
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

	const createdMats = [
		sharedPaint,
		trim.sharedGlass,
		trim.sharedLensGlass,
		trim.headlightGlow,
		trim.taillightGlow,
		trim.chromeMat,
		trim.darkAlloyMat,
	];

	return {
		paintMats: [sharedPaint],
		carInvMatrixUniform,
		headlightMats: [trim.headlightGlow],
		taillightMats: [trim.taillightGlow],
		dispose: () => {
			liveryTextures.dispose();
			for (const m of createdMats) m.dispose();
		},
	};
}
