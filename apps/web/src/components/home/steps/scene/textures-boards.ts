import * as THREE from "three";
import type { DisposableTracker } from "./disposal";

export function createTextbookSpreadTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 1280;
	canvas.height = 640;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.save();
		ctx.scale(1.25, 1.25);

		ctx.fillStyle = "#fbf8f3";
		ctx.fillRect(0, 0, 1024, 512);

		const crease = ctx.createLinearGradient(492, 0, 532, 0);
		crease.addColorStop(0, "rgba(15,23,42,0)");
		crease.addColorStop(0.5, "rgba(15,23,42,0.16)");
		crease.addColorStop(1, "rgba(15,23,42,0)");
		ctx.fillStyle = crease;
		ctx.fillRect(492, 0, 40, 512);

		ctx.fillStyle = "#e0f2fe";
		ctx.beginPath();
		ctx.roundRect(44, 42, 420, 270, 20);
		ctx.fill();

		ctx.fillStyle = "#475569";
		ctx.fillRect(44, 152, 420, 54);
		ctx.fillRect(227, 42, 54, 270);

		ctx.strokeStyle = "#f8fafc";
		ctx.lineWidth = 4;
		ctx.setLineDash([14, 12]);
		ctx.beginPath();
		ctx.moveTo(44, 179);
		ctx.lineTo(464, 179);
		ctx.moveTo(254, 42);
		ctx.lineTo(254, 312);
		ctx.stroke();
		ctx.setLineDash([]);

		ctx.fillStyle = "#2563eb";
		ctx.beginPath();
		ctx.roundRect(148, 160, 44, 24, 6);
		ctx.fill();
		ctx.fillStyle = "#f97316";
		ctx.beginPath();
		ctx.roundRect(242, 92, 24, 44, 6);
		ctx.fill();

		ctx.fillStyle = "#1e293b";
		ctx.font = '800 22px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.fillText("Առաջնահերթության կանոն", 46, 354);
		for (let i = 0; i < 4; i++) {
			ctx.fillStyle = "#cbd5e1";
			ctx.beginPath();
			ctx.roundRect(46, 382 + i * 24, i === 3 ? 280 : 390, 10, 5);
			ctx.fill();
		}

		ctx.fillStyle = "#1d4ed8";
		ctx.font = '800 24px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.fillText("Տեսական ուղեցույց", 560, 74);

		for (let i = 0; i < 7; i++) {
			ctx.fillStyle = i % 3 === 0 ? "#93c5fd" : "#cbd5e1";
			ctx.beginPath();
			ctx.roundRect(560, 112 + i * 34, i % 2 === 0 ? 390 : 320, 12, 6);
			ctx.fill();
		}

		const colors = ["#dc2626", "#2563eb", "#f59e0b"];
		colors.forEach((color, idx) => {
			ctx.fillStyle = color;
			ctx.beginPath();
			ctx.arc(610 + idx * 120, 412, 34, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			ctx.arc(610 + idx * 120, 412, 18, 0, Math.PI * 2);
			ctx.fill();
		});
		ctx.restore();
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

export function createRoadSignBoardTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 1280;
	canvas.height = 800;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.save();
		ctx.scale(1.25, 1.25);

		const bg = ctx.createLinearGradient(0, 0, 0, 640);
		bg.addColorStop(0, "#eff6ff");
		bg.addColorStop(1, "#dbeafe");
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, 1024, 640);

		ctx.fillStyle = "#1d4ed8";
		ctx.beginPath();
		ctx.roundRect(36, 32, 952, 116, 26);
		ctx.fill();

		ctx.fillStyle = "#ffffff";
		ctx.font = '900 44px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.fillText("Ճանապարհային նշաններ", 512, 104);

		ctx.strokeStyle = "rgba(59, 130, 246, 0.25)";
		ctx.lineWidth = 3;
		for (let row = 0; row < 2; row++) {
			for (let col = 0; col < 3; col++) {
				ctx.beginPath();
				ctx.roundRect(72 + col * 304, 186 + row * 214, 272, 184, 22);
				ctx.stroke();
			}
		}
		ctx.restore();
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

export function createPracticeBannerTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 1280;
	canvas.height = 360;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const bg = ctx.createLinearGradient(0, 0, 1280, 360);
		bg.addColorStop(0, "#f8fbff");
		bg.addColorStop(1, "#e2ecff");
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, 1280, 360);

		ctx.fillStyle = "#1d4ed8";
		ctx.beginPath();
		ctx.roundRect(28, 24, 1224, 152, 26);
		ctx.fill();

		ctx.fillStyle = "#ffffff";
		ctx.font = '900 54px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("Ավտոդրոմ · Գործնական դասեր", 640, 100);

		const pills = ["Ավտոկայանում", "Խաչմերուկ", "Լուսացույց"];
		pills.forEach((label, idx) => {
			const pw = 360;
			const ph = 86;
			const px = 64 + idx * 396;
			const py = 224;

			ctx.fillStyle = "#ffffff";
			ctx.strokeStyle = "#93c5fd";
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.roundRect(px, py, pw, ph, 43);
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle = "#1e293b";
			ctx.font = '800 30px "Noto Sans Armenian", "Manrope", sans-serif';
			ctx.fillText(label, px + pw / 2, py + ph / 2 + 2);
		});
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}
