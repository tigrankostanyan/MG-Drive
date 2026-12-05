import * as THREE from "three";
import type { DisposableTracker } from "./disposal";

export interface AsphaltTexturePair {
	map: THREE.CanvasTexture;
	roughnessMap: THREE.CanvasTexture;
}

export function createAsphaltMaterialTextures(tracker: DisposableTracker): AsphaltTexturePair {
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
			edgeDarkLut[x] = 1 - Math.abs(u - 0.5) * 0.14;
			const tire1 = Math.exp(-(((u - 0.21) / 0.045) ** 2)) + Math.exp(-(((u - 0.37) / 0.045) ** 2));
			const tire2 = Math.exp(-(((u - 0.63) / 0.045) ** 2)) + Math.exp(-(((u - 0.79) / 0.045) ** 2));
			wearLut[x] = (tire1 + tire2) * 9;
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

				const grain = (n - 0.5) * 20;
				const baseR = Math.max(24, Math.min(255, (54 * edgeDark - wear + grain) | 0));
				const baseG = Math.max(28, Math.min(255, (63 * edgeDark - wear + grain) | 0));
				const baseB = Math.max(36, Math.min(255, (77 * edgeDark - wear + grain) | 0));

				const idx = (y * w + x) * 4;
				dData[idx] = baseR;
				dData[idx + 1] = baseG;
				dData[idx + 2] = baseB;
				dData[idx + 3] = 255;

				const rVal = Math.max(115, Math.min(245, (214 - wear * 3.5 + (n - 0.5) * 30) | 0));
				rData[idx] = rVal;
				rData[idx + 1] = rVal;
				rData[idx + 2] = rVal;
				rData[idx + 3] = 255;
			}
		}
		ctx.putImageData(diffImg, 0, 0);
		rCtx.putImageData(roughImg, 0, 0);

		ctx.fillStyle = "rgba(244, 248, 255, 0.92)";
		ctx.fillRect(16, 0, 8, h);
		ctx.fillRect(w - 24, 0, 8, h);

		ctx.fillStyle = "rgba(248, 250, 252, 0.9)";
		for (let y = 24; y < h - 24; y += 116) {
			ctx.fillRect(w * 0.5 - 4, y, 8, 60);
		}
	}

	const map = tracker.trackTex(new THREE.CanvasTexture(diffCanvas));
	map.wrapS = THREE.ClampToEdgeWrapping;
	map.wrapT = THREE.RepeatWrapping;
	map.repeat.set(1, 24);
	map.colorSpace = THREE.SRGBColorSpace;
	map.anisotropy = 8;

	const roughnessMap = tracker.trackTex(new THREE.CanvasTexture(roughCanvas));
	roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
	roughnessMap.wrapT = THREE.RepeatWrapping;
	roughnessMap.repeat.set(1, 24);
	roughnessMap.anisotropy = 4;

	return { map, roughnessMap };
}

export function createAsphaltTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	return createAsphaltMaterialTextures(tracker).map;
}

export function createPlainAsphaltMaterialTextures(
	tracker: DisposableTracker,
	repeatX = 4,
	repeatY = 4,
): AsphaltTexturePair {
	const size = 256;
	const diffCanvas = document.createElement("canvas");
	diffCanvas.width = size;
	diffCanvas.height = size;
	const ctx = diffCanvas.getContext("2d");

	const roughCanvas = document.createElement("canvas");
	roughCanvas.width = size;
	roughCanvas.height = size;
	const rCtx = roughCanvas.getContext("2d");

	if (ctx && rCtx) {
		const diffImg = ctx.createImageData(size, size);
		const roughImg = rCtx.createImageData(size, size);
		const dData = diffImg.data;
		const rData = roughImg.data;

		let seed = 91337;
		for (let y = 0; y < size; y++) {
			for (let x = 0; x < size; x++) {
				seed ^= seed << 13;
				seed ^= seed >>> 17;
				seed ^= seed << 5;
				const n = ((seed >>> 0) & 255) / 255;
				const grain = (n - 0.5) * 18;

				const idx = (y * size + x) * 4;
				dData[idx] = Math.max(28, Math.min(255, (59 + grain) | 0));
				dData[idx + 1] = Math.max(32, Math.min(255, (69 + grain) | 0));
				dData[idx + 2] = Math.max(40, Math.min(255, (84 + grain) | 0));
				dData[idx + 3] = 255;

				const rVal = Math.max(130, Math.min(242, (206 + (n - 0.5) * 28) | 0));
				rData[idx] = rVal;
				rData[idx + 1] = rVal;
				rData[idx + 2] = rVal;
				rData[idx + 3] = 255;
			}
		}
		ctx.putImageData(diffImg, 0, 0);
		rCtx.putImageData(roughImg, 0, 0);
	}

	const map = tracker.trackTex(new THREE.CanvasTexture(diffCanvas));
	map.wrapS = THREE.RepeatWrapping;
	map.wrapT = THREE.RepeatWrapping;
	map.repeat.set(repeatX, repeatY);
	map.colorSpace = THREE.SRGBColorSpace;
	map.anisotropy = 8;

	const roughnessMap = tracker.trackTex(new THREE.CanvasTexture(roughCanvas));
	roughnessMap.wrapS = THREE.RepeatWrapping;
	roughnessMap.wrapT = THREE.RepeatWrapping;
	roughnessMap.repeat.set(repeatX, repeatY);
	roughnessMap.anisotropy = 4;

	return { map, roughnessMap };
}

export function createPlainAsphaltTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	return createPlainAsphaltMaterialTextures(tracker, 3, 3).map;
}

export function createPlazaTileTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const size = 512;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");

	if (ctx) {
		ctx.fillStyle = "#e8edf3";
		ctx.fillRect(0, 0, size, size);

		const step = 64;
		let seed = 7731;
		for (let row = 0; row < size / step; row++) {
			for (let col = 0; col < size / step; col++) {
				seed ^= seed << 13;
				seed ^= seed >>> 17;
				seed ^= seed << 5;
				const tone = (((seed >>> 0) & 31) - 16) * 0.4;
				const l = 232 + tone;
				ctx.fillStyle = `rgb(${(l - 4) | 0}, ${(l + 1) | 0}, ${(l + 7) | 0})`;
				ctx.fillRect(col * step + 1, row * step + 1, step - 2, step - 2);
			}
		}

		ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
		ctx.lineWidth = 2;
		for (let p = 0; p <= size; p += step) {
			ctx.beginPath();
			ctx.moveTo(p, 0);
			ctx.lineTo(p, size);
			ctx.moveTo(0, p);
			ctx.lineTo(size, p);
			ctx.stroke();
		}
	}

	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.wrapS = THREE.RepeatWrapping;
	tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(3, 3);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

export function createWoodDeckTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.fillStyle = "#e6cba8";
		ctx.fillRect(0, 0, 512, 512);
		for (let y = 0; y < 512; y += 64) {
			ctx.fillStyle = y % 128 === 0 ? "rgba(217, 184, 143, 0.35)" : "rgba(255, 247, 237, 0.25)";
			ctx.fillRect(0, y, 512, 62);
			ctx.fillStyle = "rgba(161, 114, 67, 0.22)";
			ctx.fillRect(0, y + 62, 512, 2);
		}
		for (let i = 0; i < 1200; i++) {
			ctx.fillStyle = "rgba(146, 98, 54, 0.05)";
			ctx.fillRect(Math.random() * 512, Math.random() * 512, 24, 1);
		}
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

export function createCheckeredTexture(
	cols: number,
	rows: number,
	tracker: DisposableTracker,
): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const cw = 256 / cols;
		const ch = 256 / rows;
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				ctx.fillStyle = (r + c) % 2 === 0 ? "#0f172a" : "#f8fafc";
				ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
			}
		}
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}
