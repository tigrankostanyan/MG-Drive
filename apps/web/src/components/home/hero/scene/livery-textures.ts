import * as THREE from "three";

export interface LiveryTextures {
	hoodTex: THREE.CanvasTexture;
	sideTex: THREE.CanvasTexture;
	roofTex: THREE.CanvasTexture;
	dispose: () => void;
}

function createHoodLogoTexture(): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.clearRect(0, 0, 512, 512);
		const grad = ctx.createLinearGradient(100, 110, 410, 280);
		grad.addColorStop(0, "#1d74f5");
		grad.addColorStop(1, "#0d47b8");
		ctx.fillStyle = grad;
		ctx.font = '900 160px "Manrope", "Inter", system-ui, sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("MG", 256, 215);

		ctx.fillStyle = "#0b1a38";
		ctx.font = '900 95px "Manrope", "Inter", system-ui, sans-serif';
		ctx.fillText("Drive", 256, 350);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

function createSideLogoTexture(): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 192;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.clearRect(0, 0, 512, 192);
		const grad = ctx.createLinearGradient(40, 50, 470, 130);
		grad.addColorStop(0, "#246ee6");
		grad.addColorStop(1, "#1649a8");
		ctx.fillStyle = grad;
		ctx.font = '900 99px "Manrope", "Inter", system-ui, sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("MG Drive", 256, 99);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

function createRoofLogoTexture(): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.clearRect(0, 0, 512, 512);
		const grad = ctx.createLinearGradient(100, 125, 410, 375);
		grad.addColorStop(0, "#4ea5ff");
		grad.addColorStop(1, "#1e63e0");
		ctx.fillStyle = grad;
		ctx.font = '900 195px "Manrope", "Inter", system-ui, sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("MG", 256, 256);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function createLiveryTextures(): LiveryTextures {
	const hoodTex = createHoodLogoTexture();
	const sideTex = createSideLogoTexture();
	const roofTex = createRoofLogoTexture();
	return {
		hoodTex,
		sideTex,
		roofTex,
		dispose: () => {
			hoodTex.dispose();
			sideTex.dispose();
			roofTex.dispose();
		},
	};
}
