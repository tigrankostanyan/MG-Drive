import * as THREE from "three";

export interface StopSignSpec {
	x: number;
	z: number;
	rotY: number;
}

export interface StreetLampSpec {
	x: number;
	z: number;
	facing: 1 | -1;
}

function freezeInstanced(mesh: THREE.InstancedMesh): THREE.InstancedMesh {
	mesh.instanceMatrix.needsUpdate = true;
	mesh.matrixAutoUpdate = false;
	mesh.updateMatrix();
	return mesh;
}

export function createInstancedCrosswalks(
	roadCenterX: number,
	width: number,
	depth: number,
	zPositions: number[],
	tex: THREE.Texture,
): THREE.InstancedMesh {
	const geo = new THREE.PlaneGeometry(width, depth);
	geo.rotateX(-Math.PI / 2);
	const mat = new THREE.MeshStandardMaterial({
		map: tex,
		transparent: true,
		roughness: 0.72,
		metalness: 0.04,
		depthWrite: false,
		polygonOffset: true,
		polygonOffsetFactor: -1,
	});
	const mesh = new THREE.InstancedMesh(geo, mat, zPositions.length);
	mesh.receiveShadow = true;
	mesh.renderOrder = 1;
	const dummy = new THREE.Object3D();
	zPositions.forEach((cz, idx) => {
		dummy.position.set(roadCenterX, 0.004, cz);
		dummy.rotation.set(0, 0, 0);
		dummy.scale.set(1, 1, 1);
		dummy.updateMatrix();
		mesh.setMatrixAt(idx, dummy.matrix);
	});
	return freezeInstanced(mesh);
}

export function createInstancedTrafficCones(positions: [number, number][]): THREE.Group {
	const group = new THREE.Group();
	const count = positions.length;

	const rubberMat = new THREE.MeshStandardMaterial({
		color: 0x1d222b,
		roughness: 0.88,
		metalness: 0.05,
	});
	const orangeMat = new THREE.MeshStandardMaterial({
		color: 0xf45d0d,
		roughness: 0.34,
		metalness: 0.06,
	});
	const reflectiveMat = new THREE.MeshStandardMaterial({
		color: 0xf1f5f9,
		roughness: 0.2,
		metalness: 0.25,
	});

	const bases = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.18, 0.2, 0.045, 8),
		rubberMat,
		count,
	);
	bases.castShadow = true;
	const bodies = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.035, 0.14, 0.54, 16),
		orangeMat,
		count,
	);
	bodies.castShadow = true;
	const stripes1 = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.066, 0.088, 0.1, 16),
		reflectiveMat,
		count,
	);
	const stripes2 = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.104, 0.12, 0.07, 16),
		reflectiveMat,
		count,
	);

	const dummy = new THREE.Object3D();
	positions.forEach(([cx, cz], i) => {
		dummy.scale.set(1, 1, 1);
		dummy.position.set(cx, 0.0225, cz);
		dummy.rotation.set(0, Math.PI / 8, 0);
		dummy.updateMatrix();
		bases.setMatrixAt(i, dummy.matrix);

		dummy.rotation.set(0, 0, 0);
		dummy.position.set(cx, 0.315, cz);
		dummy.updateMatrix();
		bodies.setMatrixAt(i, dummy.matrix);

		dummy.position.set(cx, 0.4, cz);
		dummy.updateMatrix();
		stripes1.setMatrixAt(i, dummy.matrix);

		dummy.position.set(cx, 0.23, cz);
		dummy.updateMatrix();
		stripes2.setMatrixAt(i, dummy.matrix);
	});

	group.add(
		freezeInstanced(bases),
		freezeInstanced(bodies),
		freezeInstanced(stripes1),
		freezeInstanced(stripes2),
	);
	return group;
}

export function createInstancedStopSigns(
	specs: StopSignSpec[],
	baseY: number,
	stopTex: THREE.Texture,
): THREE.Group {
	const group = new THREE.Group();
	const count = specs.length;

	const poleMat = new THREE.MeshStandardMaterial({
		color: 0x9aa6b5,
		roughness: 0.34,
		metalness: 0.78,
	});
	const faceMat = new THREE.MeshStandardMaterial({
		map: stopTex,
		transparent: true,
		roughness: 0.24,
		metalness: 0.12,
		side: THREE.FrontSide,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	});
	const backMat = new THREE.MeshStandardMaterial({
		color: 0xb7c0cc,
		roughness: 0.42,
		metalness: 0.55,
	});

	const poles = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.026, 0.03, 1.85, 10),
		poleMat,
		count,
	);
	poles.castShadow = true;
	const faces = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.64, 0.64), faceMat, count);
	const backGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.014, 8);
	backGeo.rotateX(Math.PI / 2);
	backGeo.rotateZ(Math.PI / 8);
	const backs = new THREE.InstancedMesh(backGeo, backMat, count);

	const dummy = new THREE.Object3D();
	specs.forEach((s, i) => {
		const sinY = Math.sin(s.rotY);
		const cosY = Math.cos(s.rotY);
		dummy.scale.set(1, 1, 1);
		dummy.rotation.set(0, s.rotY, 0);

		dummy.position.set(s.x - sinY * 0.035, baseY + 0.925, s.z - cosY * 0.035);
		dummy.updateMatrix();
		poles.setMatrixAt(i, dummy.matrix);

		dummy.position.set(s.x + sinY * 0.013, baseY + 1.62, s.z + cosY * 0.013);
		dummy.updateMatrix();
		faces.setMatrixAt(i, dummy.matrix);

		dummy.position.set(s.x + sinY * 0.002, baseY + 1.62, s.z + cosY * 0.002);
		dummy.updateMatrix();
		backs.setMatrixAt(i, dummy.matrix);
	});

	group.add(freezeInstanced(poles), freezeInstanced(faces), freezeInstanced(backs));
	return group;
}

export function createInstancedStreetLamps(specs: StreetLampSpec[], baseY: number): THREE.Group {
	const group = new THREE.Group();
	const count = specs.length;

	const metalMat = new THREE.MeshStandardMaterial({
		color: 0x333c4a,
		roughness: 0.34,
		metalness: 0.8,
	});
	const lensMat = new THREE.MeshStandardMaterial({
		color: 0xffffff,
		emissive: new THREE.Color(0xfff7e6),
		emissiveIntensity: 0.45,
		roughness: 0.2,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	});

	const poles = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.045, 0.08, 4.6, 10),
		metalMat,
		count,
	);
	poles.castShadow = true;
	const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(1.05, 0.065, 0.085), metalMat, count);
	const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.07, 0.2), metalMat, count);
	const lensGeo = new THREE.PlaneGeometry(0.32, 0.14);
	lensGeo.rotateX(Math.PI / 2);
	const lenses = new THREE.InstancedMesh(lensGeo, lensMat, count);

	const dummy = new THREE.Object3D();
	specs.forEach((l, i) => {
		dummy.scale.set(1, 1, 1);
		dummy.rotation.set(0, 0, 0);

		dummy.position.set(l.x, baseY + 2.3, l.z);
		dummy.updateMatrix();
		poles.setMatrixAt(i, dummy.matrix);

		dummy.position.set(l.x + l.facing * 0.5, baseY + 4.55, l.z);
		dummy.updateMatrix();
		arms.setMatrixAt(i, dummy.matrix);

		dummy.position.set(l.x + l.facing * 0.96, baseY + 4.53, l.z);
		dummy.updateMatrix();
		heads.setMatrixAt(i, dummy.matrix);

		dummy.position.set(l.x + l.facing * 0.96, baseY + 4.49, l.z);
		dummy.updateMatrix();
		lenses.setMatrixAt(i, dummy.matrix);
	});

	group.add(
		freezeInstanced(poles),
		freezeInstanced(arms),
		freezeInstanced(heads),
		freezeInstanced(lenses),
	);
	return group;
}
