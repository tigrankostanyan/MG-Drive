import * as THREE from "three";
import { createBarkTexture, createBotanicalLeafClusterTexture } from "./prop-textures";

export interface TreeSpec {
	x: number;
	z: number;
	scale: number;
	seed: number;
}

const BRANCH_ANGLES = [
	{ rx: 0.45, rz: 0.38 },
	{ rx: -0.4, rz: 0.44 },
	{ rx: 0.35, rz: -0.46 },
	{ rx: -0.46, rz: -0.32 },
];

export function createInstancedBotanicalTrees(treeSpecs: TreeSpec[], baseY: number): THREE.Group {
	const group = new THREE.Group();
	const barkTex = createBarkTexture();
	const leafTex = createBotanicalLeafClusterTexture();

	const barkMat = new THREE.MeshStandardMaterial({
		map: barkTex,
		roughness: 0.92,
		metalness: 0.02,
	});
	const planterMat = new THREE.MeshStandardMaterial({
		color: 0xc9c4bc,
		roughness: 0.78,
		metalness: 0.04,
	});
	const leafMat = new THREE.MeshStandardMaterial({
		map: leafTex,
		alphaTest: 0.38,
		side: THREE.DoubleSide,
		roughness: 0.74,
		metalness: 0.02,
	});

	const planters = new THREE.InstancedMesh(
		new THREE.BoxGeometry(1.16, 0.12, 1.16),
		planterMat,
		treeSpecs.length,
	);
	planters.receiveShadow = true;

	const trunks = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.085, 0.145, 1.85, 9),
		barkMat,
		treeSpecs.length,
	);
	trunks.castShadow = true;

	const branches = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.032, 0.065, 0.95, 7),
		barkMat,
		treeSpecs.length * 4,
	);

	const cardsPerTree = 22;
	const foliage = new THREE.InstancedMesh(
		new THREE.PlaneGeometry(1.42, 1.42),
		leafMat,
		treeSpecs.length * cardsPerTree,
	);
	// Alpha-tested leaf cards skip shadow maps to avoid 330+ alpha cutout shadow passes.
	foliage.castShadow = false;
	foliage.receiveShadow = false;

	const dummy = new THREE.Object3D();
	const tintColor = new THREE.Color();
	let branchIdx = 0;
	let cardIdx = 0;

	for (let ti = 0; ti < treeSpecs.length; ti++) {
		const spec = treeSpecs[ti];
		if (!spec) continue;
		const { x, z, scale, seed } = spec;

		let s = seed;
		const rand = () => {
			s = (s * 16807) % 2147483647;
			return (s - 1) / 2147483646;
		};

		dummy.position.set(x, baseY + 0.05, z);
		dummy.rotation.set(0, 0, 0);
		dummy.scale.set(scale, 1, scale);
		dummy.updateMatrix();
		planters.setMatrixAt(ti, dummy.matrix);

		dummy.position.set(x, baseY + 0.92 * scale, z);
		dummy.rotation.set((rand() - 0.5) * 0.06, rand() * Math.PI, (rand() - 0.5) * 0.06);
		dummy.scale.setScalar(scale);
		dummy.updateMatrix();
		trunks.setMatrixAt(ti, dummy.matrix);

		for (const ba of BRANCH_ANGLES) {
			dummy.position.set(x, baseY + 1.62 * scale, z);
			dummy.rotation.set(ba.rx, rand() * 0.4, ba.rz);
			dummy.scale.setScalar(scale);
			dummy.translateY(0.42 * scale);
			dummy.updateMatrix();
			branches.setMatrixAt(branchIdx++, dummy.matrix);
		}

		for (let c = 0; c < cardsPerTree; c++) {
			const layer = c < 8 ? 0 : c < 17 ? 1 : 2;
			const countInLayer = layer === 0 ? 8 : layer === 1 ? 9 : 5;
			const ang = (c / countInLayer) * Math.PI * 2 + rand() * 0.7;
			const rad =
				(layer === 0 ? 0.55 + rand() * 0.52 : layer === 1 ? 0.3 + rand() * 0.58 : rand() * 0.36) *
				scale;
			const cy =
				baseY +
				(layer === 0
					? 2.05 + rand() * 0.45
					: layer === 1
						? 2.65 + rand() * 0.52
						: 3.22 + rand() * 0.42) *
					scale;

			dummy.position.set(x + Math.cos(ang) * rad, cy, z + Math.sin(ang) * rad);
			dummy.rotation.set((rand() - 0.5) * 1.15, rand() * Math.PI * 2, (rand() - 0.5) * 1.15);
			dummy.scale.setScalar((0.78 + rand() * 0.48) * scale);
			dummy.updateMatrix();
			foliage.setMatrixAt(cardIdx, dummy.matrix);

			const brightness =
				layer === 0
					? 0.76 + rand() * 0.14
					: layer === 1
						? 0.92 + rand() * 0.14
						: 1.04 + rand() * 0.12;
			tintColor.setRGB(brightness * 0.96, brightness * 1.02, brightness * 0.92);
			foliage.setColorAt(cardIdx, tintColor);
			cardIdx++;
		}
	}

	for (const mesh of [planters, trunks, branches, foliage]) {
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		mesh.matrixAutoUpdate = false;
		mesh.updateMatrix();
	}

	group.add(planters, trunks, branches, foliage);
	return group;
}
