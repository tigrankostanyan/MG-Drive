import * as THREE from "three";

export interface BuildingSpec {
	x: number;
	z: number;
	w: number;
	h: number;
	d: number;
	floors: number;
	tone: "travertine" | "sandstone" | "pearl";
}

const BUILDING_TONES: Record<BuildingSpec["tone"], number> = {
	travertine: 0xeee9e0,
	sandstone: 0xe6ddd0,
	pearl: 0xe7ecf2,
};

function freeze(mesh: THREE.InstancedMesh): THREE.InstancedMesh {
	mesh.instanceMatrix.needsUpdate = true;
	if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
	mesh.matrixAutoUpdate = false;
	mesh.updateMatrix();
	return mesh;
}

export function createInstancedCoastalBuildings(
	specs: BuildingSpec[],
	baseY: number,
	sharedGlassTex: THREE.Texture,
): THREE.Group {
	const group = new THREE.Group();
	const bCount = specs.length;
	const totalSlabs = specs.reduce((sum, b) => sum + b.floors + 1, 0);

	// White base material allows per-instance colors without tint darkening.
	const wallMat = new THREE.MeshStandardMaterial({
		color: 0xffffff,
		roughness: 0.7,
		metalness: 0.04,
	});
	const trimMat = new THREE.MeshStandardMaterial({
		color: 0x333f50,
		roughness: 0.4,
		metalness: 0.55,
	});
	const glassMat = new THREE.MeshStandardMaterial({
		map: sharedGlassTex,
		roughness: 0.14,
		metalness: 0.3,
		envMapIntensity: 1.35,
	});

	const cores = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), glassMat, bCount);
	cores.castShadow = true;
	cores.receiveShadow = true;

	const slabs = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.18, 1), wallMat, totalSlabs);
	slabs.receiveShadow = true;

	const piers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 1, 0.42), wallMat, bCount * 4);
	const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.24, 1), trimMat, bCount);

	const dummy = new THREE.Object3D();
	const toneColor = new THREE.Color();
	let slabIdx = 0;
	let pierIdx = 0;

	specs.forEach((b, bi) => {
		toneColor.setHex(BUILDING_TONES[b.tone]);
		dummy.rotation.set(0, 0, 0);

		dummy.position.set(b.x, baseY + b.h / 2, b.z);
		dummy.scale.set(b.w - 0.18, b.h, b.d - 0.18);
		dummy.updateMatrix();
		cores.setMatrixAt(bi, dummy.matrix);

		const floorH = b.h / b.floors;
		for (let f = 0; f <= b.floors; f++) {
			dummy.position.set(b.x, baseY + f * floorH + 0.06, b.z);
			dummy.scale.set(b.w + 0.16, 1, b.d + 0.16);
			dummy.updateMatrix();
			slabs.setMatrixAt(slabIdx, dummy.matrix);
			slabs.setColorAt(slabIdx, toneColor);
			slabIdx++;
		}

		for (const sx of [-1, 1]) {
			for (const sz of [-1, 1]) {
				dummy.position.set(
					b.x + sx * (b.w / 2 - 0.16),
					baseY + b.h / 2,
					b.z + sz * (b.d / 2 - 0.16),
				);
				dummy.scale.set(1, b.h + 0.1, 1);
				dummy.updateMatrix();
				piers.setMatrixAt(pierIdx, dummy.matrix);
				piers.setColorAt(pierIdx, toneColor);
				pierIdx++;
			}
		}

		dummy.position.set(b.x, baseY + b.h + 0.18, b.z);
		dummy.scale.set(b.w + 0.2, 1, b.d + 0.2);
		dummy.updateMatrix();
		caps.setMatrixAt(bi, dummy.matrix);
	});

	group.add(freeze(cores), freeze(slabs), freeze(piers), freeze(caps));
	return group;
}
