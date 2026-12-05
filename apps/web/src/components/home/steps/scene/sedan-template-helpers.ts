import * as THREE from "three";
import { attachSedanLiveryShader } from "../../scene-shared/sedan-livery-shader";
import type { DisposableTracker } from "./disposal";
import type { RealisticSedanTemplate } from "./sedan-template-loader";

export function trackObjectResources(root: THREE.Object3D, tracker: DisposableTracker): void {
	root.traverse((obj) => {
		if (!(obj instanceof THREE.Mesh)) return;
		if (obj.geometry) tracker.trackGeo(obj.geometry);
		const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
		for (const m of mats) {
			if (!m) continue;
			tracker.trackMat(m);
			if (m instanceof THREE.MeshStandardMaterial) {
				if (m.map) tracker.trackTex(m.map);
				if (m.emissiveMap) tracker.trackTex(m.emissiveMap);
				if (m.roughnessMap) tracker.trackTex(m.roughnessMap);
				if (m.normalMap) tracker.trackTex(m.normalMap);
			}
		}
	});
}

export function createSedanPaintMaterial(
	template: RealisticSedanTemplate,
	carInvMatrixUniform: { value: THREE.Matrix4 },
	options: { bodyColor: number; hasLivery: boolean },
	tracker: DisposableTracker,
): THREE.MeshPhysicalMaterial {
	const isPearl =
		options.bodyColor === 0xffffff ||
		options.bodyColor === 0xf8fafc ||
		options.bodyColor === 0xf1f5f9;

	const mat = tracker.trackMat(
		new THREE.MeshPhysicalMaterial({
			color: isPearl ? 0xf7faff : options.bodyColor,
			metalness: isPearl ? 0.18 : 0.45,
			roughness: isPearl ? 0.14 : 0.2,
			clearcoat: 1.0,
			clearcoatRoughness: 0.04,
			envMapIntensity: 1.2,
		}),
	);

	attachSedanLiveryShader(
		mat,
		{
			carInvMatrixUniform,
			liveryEnabledUniform: { value: options.hasLivery ? 1.0 : 0.0 },
			hoodTex: template.hoodTex,
			sideTex: template.sideTex,
			roofTex: template.roofTex,
		},
		"steps-mg-sedan-livery",
	);

	return mat;
}

export function buildPlaceholderBodyGeometry(tracker: DisposableTracker): THREE.BufferGeometry {
	const shape = new THREE.Shape();
	shape.moveTo(-1.02, 0.14);
	shape.lineTo(1.04, 0.14);
	shape.quadraticCurveTo(1.12, 0.24, 1.06, 0.36);
	shape.lineTo(0.58, 0.44);
	shape.quadraticCurveTo(0.36, 0.72, 0.14, 0.74);
	shape.lineTo(-0.46, 0.74);
	shape.quadraticCurveTo(-0.74, 0.7, -0.92, 0.44);
	shape.lineTo(-1.06, 0.38);
	shape.quadraticCurveTo(-1.1, 0.24, -1.02, 0.14);

	const geo = new THREE.ExtrudeGeometry(shape, {
		depth: 0.86,
		bevelEnabled: true,
		bevelThickness: 0.06,
		bevelSize: 0.05,
		bevelSegments: 2,
		curveSegments: 10,
	});
	geo.translate(0, 0, -0.43);
	geo.rotateY(-Math.PI / 2);
	geo.computeVertexNormals();
	return tracker.trackGeo(geo);
}
