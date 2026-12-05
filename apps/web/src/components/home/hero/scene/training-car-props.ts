import * as THREE from "three";

export function createArmenianPlateTexture(): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");

	if (ctx) {
		ctx.fillStyle = "#101319";
		ctx.fillRect(0, 0, 512, 128);

		const px = 9;
		const py = 7;
		const pw = 494;
		const ph = 94;
		const r = 8;

		ctx.save();
		ctx.beginPath();
		ctx.roundRect(px, py, pw, ph, r);
		ctx.clip();

		const bg = ctx.createLinearGradient(0, py, 0, py + ph);
		bg.addColorStop(0, "#ffffff");
		bg.addColorStop(0.5, "#f3f6fa");
		bg.addColorStop(1, "#e2e8f0");
		ctx.fillStyle = bg;
		ctx.fillRect(px, py, pw, ph);

		const stripW = 47;
		ctx.fillStyle = "#0033a0";
		ctx.fillRect(px, py, stripW, ph);

		const fx = px + 9;
		const fy = py + 14;
		const fw = 29;
		const fh = 7;
		ctx.fillStyle = "#d90012";
		ctx.fillRect(fx, fy, fw, fh);
		ctx.fillStyle = "#0033a0";
		ctx.fillRect(fx, fy + fh, fw, fh);
		ctx.fillStyle = "#f2a800";
		ctx.fillRect(fx, fy + fh * 2, fw, fh);
		ctx.strokeStyle = "rgba(255,255,255,0.45)";
		ctx.lineWidth = 1;
		ctx.strokeRect(fx, fy, fw, fh * 3);

		ctx.fillStyle = "#ffffff";
		ctx.font = '800 17px "Manrope", "Noto Sans Armenian", sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("AM", px + stripW / 2, py + 66);

		ctx.fillStyle = "#0b0e14";
		ctx.font = '900 58px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("ԱՐՏԻԿ", px + stripW + (pw - stripW) / 2, py + ph / 2 + 3);

		ctx.strokeStyle = "#141820";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.roundRect(px + 1.5, py + 1.5, pw - 3, ph - 3, r - 1);
		ctx.stroke();
		ctx.restore();

		ctx.fillStyle = "#e2e8f0";
		ctx.font = '700 13px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("ԱՐՏԻԿ ԱՎՏՈԴՊՐՈՑ  •  MG DRIVE", 256, 115);
	}

	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

function createRoofSignTexture(): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 170;
	const ctx = canvas.getContext("2d");

	if (ctx) {
		const grad = ctx.createLinearGradient(0, 0, 0, 170);
		grad.addColorStop(0, "#ffffff");
		grad.addColorStop(0.65, "#f8fafc");
		grad.addColorStop(1, "#e2e8f0");
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, 512, 170);

		ctx.fillStyle = "#0f172a";
		ctx.fillRect(0, 0, 512, 9);
		ctx.fillStyle = "#2563eb";
		ctx.fillRect(0, 157, 512, 13);

		const cx = 89;
		const cy = 91;
		const rad = 56;
		ctx.save();
		ctx.beginPath();
		ctx.moveTo(cx, cy - rad);
		ctx.lineTo(cx + rad * 0.96, cy + rad * 0.72);
		ctx.lineTo(cx - rad * 0.96, cy + rad * 0.72);
		ctx.closePath();
		ctx.fillStyle = "#ffffff";
		ctx.fill();
		ctx.lineWidth = 10;
		ctx.lineJoin = "round";
		ctx.strokeStyle = "#dc2626";
		ctx.stroke();

		ctx.fillStyle = "#0f172a";
		ctx.font = '900 47px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("Ու", cx, cy + 11);
		ctx.restore();

		ctx.fillStyle = "#0b1120";
		ctx.font = '900 39px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("ՈՒՍՈՒՄՆԱԿԱՆ", 318, 67);

		ctx.fillStyle = "#1d4ed8";
		ctx.font = '800 22px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.fillText("ԱՐՏԻԿ ԱՎՏՈԴՊՐՈՑ", 318, 112);
	}

	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function createLicensePlateMesh(
	width = 0.52,
	height = 0.125,
	sharedTexture?: THREE.Texture,
): THREE.Group {
	const group = new THREE.Group();
	group.name = "artik_license_plate";

	const tex = sharedTexture ?? createArmenianPlateTexture();
	const depth = 0.012;

	const frameMat = new THREE.MeshStandardMaterial({
		color: 0x11141a,
		roughness: 0.45,
		metalness: 0.2,
	});
	const faceMat = new THREE.MeshStandardMaterial({
		map: tex,
		roughness: 0.28,
		metalness: 0.15,
		envMapIntensity: 0.9,
	});

	const plate = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), [
		frameMat,
		frameMat,
		frameMat,
		frameMat,
		faceMat,
		frameMat,
	]);
	group.add(plate);
	return group;
}

export function createDrivingSchoolRoofSign(): {
	group: THREE.Group;
	faceMat: THREE.MeshStandardMaterial;
} {
	const group = new THREE.Group();
	group.name = "artik_roof_sign";

	const tex = createRoofSignTexture();
	const rubberMat = new THREE.MeshStandardMaterial({
		color: 0x12151c,
		roughness: 0.85,
		metalness: 0.05,
	});
	const housingMat = new THREE.MeshStandardMaterial({
		color: 0x181d27,
		roughness: 0.35,
		metalness: 0.4,
		envMapIntensity: 1.1,
	});
	const faceMat = new THREE.MeshStandardMaterial({
		map: tex,
		emissive: new THREE.Color(0xffffff),
		emissiveMap: tex,
		emissiveIntensity: 0.12,
		roughness: 0.18,
		metalness: 0.05,
		envMapIntensity: 1.0,
	});

	for (const xPos of [-0.19, 0.19]) {
		const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.016, 20), rubberMat);
		foot.position.set(xPos, 0.008, 0);
		group.add(foot);
	}

	const base = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.024, 0.21), housingMat);
	base.position.set(0, 0.026, 0);
	group.add(base);

	const w = 0.56;
	const h = 0.175;
	const zBottom = 0.095;
	const zTop = 0.036;

	const shape = new THREE.Shape();
	shape.moveTo(-zBottom, 0);
	shape.lineTo(zBottom, 0);
	shape.lineTo(zTop, h);
	shape.lineTo(-zTop, h);
	shape.closePath();

	const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
		depth: w,
		bevelEnabled: true,
		bevelThickness: 0.012,
		bevelSize: 0.01,
		bevelSegments: 2,
	});
	extrudeGeo.rotateY(Math.PI / 2);
	extrudeGeo.translate(-w / 2, 0.036, 0);

	group.add(new THREE.Mesh(extrudeGeo, housingMat));

	const slopeAngle = Math.atan2(zBottom - zTop, h);
	const slantHeight = Math.hypot(h, zBottom - zTop) - 0.014;
	const faceGeo = new THREE.PlaneGeometry(w - 0.016, slantHeight);

	const frontFace = new THREE.Mesh(faceGeo, faceMat);
	frontFace.position.set(0, 0.036 + h / 2, (zBottom + zTop) / 2 + 0.011);
	frontFace.rotation.x = -slopeAngle;
	group.add(frontFace);

	const rearFace = new THREE.Mesh(faceGeo, faceMat);
	rearFace.position.set(0, 0.036 + h / 2, -((zBottom + zTop) / 2 + 0.011));
	rearFace.rotation.y = Math.PI;
	rearFace.rotation.x = -slopeAngle;
	group.add(rearFace);

	return { group, faceMat };
}
