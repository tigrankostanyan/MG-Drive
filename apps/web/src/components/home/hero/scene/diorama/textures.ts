import * as THREE from "three";

export function createRealisticAsphaltTextures(): {
	map: THREE.CanvasTexture;
	roughnessMap: THREE.CanvasTexture;
} {
	const w = 512;
	const h = 1024;

	const diffCanvas = document.createElement("canvas");
	diffCanvas.width = w;
	diffCanvas.height = h;
	const ctx = diffCanvas.getContext("2d");

	const roughCanvas = document.createElement("canvas");
	roughCanvas.width = w;
	roughCanvas.height = h;
	const rCtx = roughCanvas.getContext("2d");

	if (ctx && rCtx) {
		const diffImg = ctx.createImageData(w, h);
		const roughImg = rCtx.createImageData(w, h);
		const dData = diffImg.data;
		const rData = roughImg.data;

		const edgeDarkLut = new Float32Array(w);
		const wearLut = new Float32Array(w);
		for (let x = 0; x < w; x++) {
			const u = x / w;
			edgeDarkLut[x] = 1 - Math.abs(u - 0.5) * 0.16;
			const tire1 = Math.exp(-(((u - 0.19) / 0.045) ** 2)) + Math.exp(-(((u - 0.35) / 0.045) ** 2));
			const tire2 = Math.exp(-(((u - 0.65) / 0.045) ** 2)) + Math.exp(-(((u - 0.81) / 0.045) ** 2));
			wearLut[x] = (tire1 + tire2) * 10;
		}

		let seed = 42421;
		for (let y = 0; y < h; y++) {
			for (let x = 0; x < w; x++) {
				seed ^= seed << 13;
				seed ^= seed >>> 17;
				seed ^= seed << 5;
				const n = ((seed >>> 0) & 255) / 255;

				const edgeDark = edgeDarkLut[x] ?? 1;
				const wear = wearLut[x] ?? 0;
				const grain = (n - 0.5) * 18;

				const idx = (y * w + x) * 4;
				dData[idx] = Math.max(24, Math.min(255, (58 * edgeDark - wear + grain) | 0));
				dData[idx + 1] = Math.max(28, Math.min(255, (65 * edgeDark - wear + grain) | 0));
				dData[idx + 2] = Math.max(34, Math.min(255, (76 * edgeDark - wear + grain) | 0));
				dData[idx + 3] = 255;

				const rVal = Math.max(110, Math.min(245, (212 - wear * 3.5 + (n - 0.5) * 32) | 0));
				rData[idx] = rVal;
				rData[idx + 1] = rVal;
				rData[idx + 2] = rVal;
				rData[idx + 3] = 255;
			}
		}
		ctx.putImageData(diffImg, 0, 0);
		rCtx.putImageData(roughImg, 0, 0);

		ctx.fillStyle = "rgba(244,248,255,0.9)";
		ctx.fillRect(14, 0, 6, h);
		ctx.fillRect(w - 20, 0, 6, h);

		ctx.fillStyle = "rgba(244,248,255,0.85)";
		for (let y = 20; y < h - 20; y += 92) {
			ctx.fillRect(w * 0.5 - 3, y, 6, 46);
		}
	}

	const map = new THREE.CanvasTexture(diffCanvas);
	map.colorSpace = THREE.SRGBColorSpace;
	map.wrapS = THREE.ClampToEdgeWrapping;
	map.wrapT = THREE.RepeatWrapping;
	map.repeat.set(1, 5);
	map.anisotropy = 4;

	const roughnessMap = new THREE.CanvasTexture(roughCanvas);
	roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
	roughnessMap.wrapT = THREE.RepeatWrapping;
	roughnessMap.repeat.set(1, 5);
	roughnessMap.anisotropy = 2;

	return { map, roughnessMap };
}

export function createCrosswalkTexture(): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 64;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.clearRect(0, 0, 256, 64);
		ctx.fillStyle = "rgba(245,249,255,0.92)";
		const stripes = 9;
		const pad = 14;
		const usable = 256 - pad * 2;
		const stripeW = usable / (stripes * 1.85 - 0.85);
		for (let i = 0; i < stripes; i++) {
			ctx.fillRect(pad + i * stripeW * 1.85, 4, stripeW, 56);
		}
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function createPromenadePaverTexture(): THREE.CanvasTexture {
	const size = 256;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const img = ctx.createImageData(size, size);
		const d = img.data;
		let seed = 90123;
		for (let i = 0; i < size * size; i++) {
			seed ^= seed << 13;
			seed ^= seed >>> 17;
			seed ^= seed << 5;
			const g = (((seed >>> 0) & 255) / 255 - 0.5) * 14;
			const p = i * 4;
			d[p] = (224 + g) | 0;
			d[p + 1] = (221 + g) | 0;
			d[p + 2] = (214 + g) | 0;
			d[p + 3] = 255;
		}
		ctx.putImageData(img, 0, 0);

		ctx.strokeStyle = "rgba(130, 140, 152, 0.36)";
		ctx.lineWidth = 2;
		const step = size / 4;
		for (let i = 0; i <= 4; i++) {
			ctx.beginPath();
			ctx.moveTo(i * step, 0);
			ctx.lineTo(i * step, size);
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(0, i * step);
			ctx.lineTo(size, i * step);
			ctx.stroke();
		}
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = THREE.RepeatWrapping;
	tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(4, 24);
	tex.anisotropy = 4;
	return tex;
}

export function createRealisticGrassTexture(): THREE.CanvasTexture {
	const size = 256;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const img = ctx.createImageData(size, size);
		const d = img.data;
		let seed = 71337;
		for (let y = 0; y < size; y++) {
			for (let x = 0; x < size; x++) {
				seed ^= seed << 13;
				seed ^= seed >>> 17;
				seed ^= seed << 5;
				const n = ((seed >>> 0) & 255) / 255;
				const patch =
					Math.sin(x * 0.075) * Math.cos(y * 0.075) * 0.5 + Math.sin((x + y) * 0.045) * 0.5;
				const blade = (n - 0.5) * 26;
				const tone = patch * 12 + blade;

				const p = (y * size + x) * 4;
				d[p] = Math.max(52, Math.min(138, (88 + tone * 0.72) | 0));
				d[p + 1] = Math.max(88, Math.min(176, (132 + tone) | 0));
				d[p + 2] = Math.max(46, Math.min(112, (74 + tone * 0.55) | 0));
				d[p + 3] = 255;
			}
		}
		ctx.putImageData(img, 0, 0);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = THREE.RepeatWrapping;
	tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(5, 34);
	tex.anisotropy = 4;
	return tex;
}
