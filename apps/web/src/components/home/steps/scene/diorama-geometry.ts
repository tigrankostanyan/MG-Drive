import * as THREE from "three";
import { WORLD_Y } from "../steps-config";
import type { DisposableTracker } from "./disposal";

export function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
	const hw = w / 2;
	const hh = h / 2;
	const s = new THREE.Shape();
	s.moveTo(-hw + r, -hh);
	s.lineTo(hw - r, -hh);
	s.quadraticCurveTo(hw, -hh, hw, -hh + r);
	s.lineTo(hw, hh - r);
	s.quadraticCurveTo(hw, hh, hw - r, hh);
	s.lineTo(-hw + r, hh);
	s.quadraticCurveTo(-hw, hh, -hw, hh - r);
	s.lineTo(-hw, -hh + r);
	s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
	return s;
}

export function createRoundedRectPath(w: number, h: number, r: number): THREE.Path {
	const hw = w / 2;
	const hh = h / 2;
	const p = new THREE.Path();
	p.moveTo(-hw + r, -hh);
	p.lineTo(hw - r, -hh);
	p.quadraticCurveTo(hw, -hh, hw, -hh + r);
	p.lineTo(hw, hh - r);
	p.quadraticCurveTo(hw, hh, hw - r, hh);
	p.lineTo(-hw + r, hh);
	p.quadraticCurveTo(-hw, hh, -hw, hh - r);
	p.lineTo(-hw, -hh + r);
	p.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
	return p;
}

export function buildDioramaPad(
	cx: number,
	cz: number,
	w: number,
	d: number,
	radius: number,
	slabMat: THREE.Material,
	topMat: THREE.Material,
	curbMat: THREE.Material,
	tracker: DisposableTracker,
	scene: THREE.Scene,
): void {
	const group = new THREE.Group();
	group.position.set(cx, 0, cz);

	const slabShape = createRoundedRectShape(w, d, radius);
	const slabGeo = tracker.trackGeo(
		new THREE.ExtrudeGeometry(slabShape, {
			depth: 0.34,
			bevelEnabled: true,
			bevelThickness: 0.03,
			bevelSize: 0.06,
			bevelSegments: 2,
			curveSegments: 14,
		}),
	);
	slabGeo.rotateX(-Math.PI / 2);
	const slabMesh = new THREE.Mesh(slabGeo, slabMat);
	slabMesh.position.y = 0.03;
	slabMesh.castShadow = true;
	slabMesh.receiveShadow = true;
	group.add(slabMesh);

	const innerW = w - 0.28;
	const innerD = d - 0.28;
	const innerR = Math.max(0.35, radius - 0.14);
	const topShape = createRoundedRectShape(innerW, innerD, innerR);
	const topGeo = tracker.trackGeo(new THREE.ShapeGeometry(topShape, 16));
	topGeo.rotateX(-Math.PI / 2);
	const uvAttr = topGeo.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < uvAttr.count; i++) {
		uvAttr.setXY(i, (uvAttr.getX(i) + innerW / 2) / innerW, (uvAttr.getY(i) + innerD / 2) / innerD);
	}
	uvAttr.needsUpdate = true;

	const topMesh = new THREE.Mesh(topGeo, topMat);
	topMesh.position.y = WORLD_Y.padSurface;
	topMesh.receiveShadow = true;
	group.add(topMesh);

	const curbOuter = createRoundedRectShape(w - 0.04, d - 0.04, Math.max(0.4, radius - 0.02));
	curbOuter.holes.push(createRoundedRectPath(innerW, innerD, innerR));
	const curbGeo = tracker.trackGeo(
		new THREE.ExtrudeGeometry(curbOuter, {
			depth: 0.026,
			bevelEnabled: false,
			curveSegments: 14,
		}),
	);
	curbGeo.rotateX(-Math.PI / 2);
	const curbMesh = new THREE.Mesh(curbGeo, curbMat);
	curbMesh.position.y = WORLD_Y.padSlabTop;
	curbMesh.receiveShadow = true;
	group.add(curbMesh);

	scene.add(group);
}

function buildCurbStripGeometry(
	points: THREE.Vector3[],
	rights: THREE.Vector3[],
	centerOffset: number,
	halfWidth: number,
	yBottom: number,
	yTop: number,
	closed: boolean,
): THREE.BufferGeometry {
	const count = points.length;
	const segs = closed ? count : count - 1;
	const positions: number[] = [];
	const indices: number[] = [];

	for (let i = 0; i <= segs; i++) {
		const idx = i % count;
		const pt = points[idx];
		const right = rights[idx];
		if (!pt || !right) continue;

		const innerX = pt.x + right.x * (centerOffset - halfWidth);
		const innerZ = pt.z + right.z * (centerOffset - halfWidth);
		const outerX = pt.x + right.x * (centerOffset + halfWidth);
		const outerZ = pt.z + right.z * (centerOffset + halfWidth);

		positions.push(
			innerX,
			yBottom,
			innerZ,
			innerX,
			yTop,
			innerZ,
			outerX,
			yTop,
			outerZ,
			outerX,
			yBottom,
			outerZ,
		);

		if (i < segs) {
			const a = i * 4;
			const b = (i + 1) * 4;
			indices.push(a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
			indices.push(a, a + 1, b, a + 1, b + 1, b);
			indices.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);
		}
	}

	const geo = new THREE.BufferGeometry();
	geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
	geo.setIndex(indices);
	geo.computeVertexNormals();
	return geo;
}

export function buildRoadRibbon(
	curve: THREE.CatmullRomCurve3,
	width: number,
	segments: number,
	roadMat: THREE.Material,
	slabMat: THREE.Material,
	curbMat: THREE.Material,
	tracker: DisposableTracker,
	scene: THREE.Scene,
): void {
	const halfW = width * 0.5;
	const positions: number[] = [];
	const normals: number[] = [];
	const uvs: number[] = [];
	const indices: number[] = [];
	const skirtPositions: number[] = [];
	const skirtIndices: number[] = [];
	const samplePts: THREE.Vector3[] = [];
	const sampleRights: THREE.Vector3[] = [];
	const up = new THREE.Vector3(0, 1, 0);

	for (let i = 0; i <= segments; i++) {
		const t = i / segments;
		const pt = curve.getPointAt(t % 1);
		const tangent = curve.getTangentAt(t % 1).normalize();
		const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

		if (i < segments) {
			samplePts.push(pt);
			sampleRights.push(right);
		}

		const lp = pt.clone().addScaledVector(right, -halfW);
		const rp = pt.clone().addScaledVector(right, halfW);
		positions.push(lp.x, WORLD_Y.roadSurface, lp.z, rp.x, WORLD_Y.roadSurface, rp.z);
		normals.push(0, 1, 0, 0, 1, 0);
		uvs.push(0, t, 1, t);

		const edgeOuter = halfW + 0.16;
		const slx = pt.x - right.x * edgeOuter;
		const slz = pt.z - right.z * edgeOuter;
		const srx = pt.x + right.x * edgeOuter;
		const srz = pt.z + right.z * edgeOuter;
		skirtPositions.push(
			slx,
			0.0,
			slz,
			slx,
			WORLD_Y.roadSurface - 0.01,
			slz,
			srx,
			WORLD_Y.roadSurface - 0.01,
			srz,
			srx,
			0.0,
			srz,
		);

		if (i < segments) {
			const base = i * 2;
			indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
			const sa = i * 4;
			const sb = (i + 1) * 4;
			skirtIndices.push(sa, sa + 1, sb, sa + 1, sb + 1, sb);
			skirtIndices.push(sa + 2, sa + 3, sb + 2, sa + 3, sb + 3, sb + 2);
		}
	}

	const roadGeo = tracker.trackGeo(new THREE.BufferGeometry());
	roadGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
	roadGeo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
	roadGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
	roadGeo.setIndex(indices);
	const roadMesh = new THREE.Mesh(roadGeo, roadMat);
	roadMesh.receiveShadow = true;
	scene.add(roadMesh);

	const skirtGeo = tracker.trackGeo(new THREE.BufferGeometry());
	skirtGeo.setAttribute("position", new THREE.Float32BufferAttribute(skirtPositions, 3));
	skirtGeo.setIndex(skirtIndices);
	skirtGeo.computeVertexNormals();
	const skirtMesh = new THREE.Mesh(skirtGeo, slabMat);
	skirtMesh.castShadow = true;
	skirtMesh.receiveShadow = true;
	scene.add(skirtMesh);

	const curbOffset = halfW + 0.075;
	for (const offset of [-curbOffset, curbOffset]) {
		const curbGeo = tracker.trackGeo(
			buildCurbStripGeometry(
				samplePts,
				sampleRights,
				offset,
				0.07,
				WORLD_Y.roadSurface - 0.005,
				WORLD_Y.roadSurface + 0.045,
				true,
			),
		);
		const curb = new THREE.Mesh(curbGeo, curbMat);
		curb.castShadow = true;
		curb.receiveShadow = true;
		scene.add(curb);
	}
}
