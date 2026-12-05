import * as THREE from "three";
import type { DisposableTracker } from "./disposal";

export {
	type AsphaltTexturePair,
	createAsphaltMaterialTextures,
	createAsphaltTexture,
	createCheckeredTexture,
	createPlainAsphaltMaterialTextures,
	createPlainAsphaltTexture,
	createPlazaTileTexture,
	createWoodDeckTexture,
} from "./textures-asphalt";

export type RoadSignKind =
	| "warning-pedestrian"
	| "warning-turn"
	| "speed-60"
	| "no-entry"
	| "mandatory-straight"
	| "stop";

export function createCarLiveryTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 160;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.fillStyle = "#f8fafc";
		ctx.fillRect(0, 0, 512, 160);

		ctx.fillStyle = "#1d4ed8";
		ctx.beginPath();
		ctx.moveTo(0, 108);
		ctx.lineTo(512, 62);
		ctx.lineTo(512, 92);
		ctx.lineTo(0, 134);
		ctx.closePath();
		ctx.fill();

		ctx.fillStyle = "#60a5fa";
		ctx.beginPath();
		ctx.moveTo(0, 134);
		ctx.lineTo(512, 92);
		ctx.lineTo(512, 104);
		ctx.lineTo(0, 146);
		ctx.closePath();
		ctx.fill();

		ctx.fillStyle = "#0f172a";
		ctx.font = '800 40px "Manrope", system-ui, sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("MG Drive", 252, 54);
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function createPodiumNumberTexture(
	digit: string,
	tracker: DisposableTracker,
): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 128;
	canvas.height = 128;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.fillStyle = "#f8fafc";
		ctx.fillRect(0, 0, 128, 128);
		ctx.fillStyle = "#475569";
		ctx.font = '900 72px "JetBrains Mono", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(digit, 64, 66);
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function createRoadSignIconTexture(
	kind: RoadSignKind,
	tracker: DisposableTracker,
): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.clearRect(0, 0, 256, 256);

		if (kind === "warning-pedestrian" || kind === "warning-turn") {
			ctx.fillStyle = "#ffffff";
			ctx.strokeStyle = "#dc2626";
			ctx.lineWidth = 22;
			ctx.lineJoin = "round";
			ctx.beginPath();
			ctx.moveTo(128, 28);
			ctx.lineTo(232, 214);
			ctx.lineTo(24, 214);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle = "#0f172a";
			if (kind === "warning-pedestrian") {
				ctx.beginPath();
				ctx.arc(128, 108, 11, 0, Math.PI * 2);
				ctx.fill();
				ctx.lineWidth = 10;
				ctx.strokeStyle = "#0f172a";
				ctx.beginPath();
				ctx.moveTo(128, 120);
				ctx.lineTo(128, 162);
				ctx.lineTo(108, 192);
				ctx.moveTo(128, 162);
				ctx.lineTo(148, 192);
				ctx.moveTo(108, 138);
				ctx.lineTo(148, 138);
				ctx.stroke();
			} else {
				ctx.strokeStyle = "#0f172a";
				ctx.lineWidth = 14;
				ctx.beginPath();
				ctx.moveTo(112, 192);
				ctx.lineTo(112, 138);
				ctx.lineTo(152, 102);
				ctx.stroke();
				ctx.beginPath();
				ctx.moveTo(132, 98);
				ctx.lineTo(158, 98);
				ctx.lineTo(152, 124);
				ctx.closePath();
				ctx.fill();
			}
		} else if (kind === "speed-60" || kind === "no-entry") {
			ctx.fillStyle = kind === "no-entry" ? "#dc2626" : "#ffffff";
			ctx.strokeStyle = "#dc2626";
			ctx.lineWidth = 24;
			ctx.beginPath();
			ctx.arc(128, 128, 102, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();

			if (kind === "speed-60") {
				ctx.fillStyle = "#0f172a";
				ctx.font = '900 84px "Manrope", sans-serif';
				ctx.textAlign = "center";
				ctx.textBaseline = "middle";
				ctx.fillText("60", 128, 134);
			} else {
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(58, 112, 140, 32);
			}
		} else if (kind === "mandatory-straight") {
			ctx.fillStyle = "#2563eb";
			ctx.beginPath();
			ctx.arc(128, 128, 108, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = "#ffffff";
			ctx.lineWidth = 10;
			ctx.stroke();

			ctx.fillStyle = "#ffffff";
			ctx.fillRect(114, 104, 28, 86);
			ctx.beginPath();
			ctx.moveTo(128, 52);
			ctx.lineTo(176, 114);
			ctx.lineTo(80, 114);
			ctx.closePath();
			ctx.fill();
		} else {
			ctx.fillStyle = "#dc2626";
			ctx.strokeStyle = "#ffffff";
			ctx.lineWidth = 10;
			ctx.beginPath();
			for (let i = 0; i < 8; i++) {
				const a = (i * Math.PI) / 4 + Math.PI / 8;
				const px = 128 + Math.cos(a) * 108;
				const py = 128 + Math.sin(a) * 108;
				if (i === 0) ctx.moveTo(px, py);
				else ctx.lineTo(px, py);
			}
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#ffffff";
			ctx.font = '900 52px "Manrope", sans-serif';
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("STOP", 128, 132);
		}
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

export function createContactShadowTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 256;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
		g.addColorStop(0, "rgba(15, 23, 42, 0.56)");
		g.addColorStop(0.58, "rgba(15, 23, 42, 0.24)");
		g.addColorStop(1, "rgba(15, 23, 42, 0)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 256, 256);
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	return tex;
}
