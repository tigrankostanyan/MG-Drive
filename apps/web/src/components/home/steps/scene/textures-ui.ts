import * as THREE from "three";
import type { DisposableTracker } from "./disposal";

export {
	createPracticeBannerTexture,
	createRoadSignBoardTexture,
	createTextbookSpreadTexture,
} from "./textures-boards";

export interface DynamicRegistrationScreen {
	texture: THREE.CanvasTexture;
	update: (focusProgress: number, elapsed: number) => void;
}

export interface DynamicLicenseCard {
	texture: THREE.CanvasTexture;
	update: (focusProgress: number) => void;
}

export function createRegistrationScreen(tracker: DisposableTracker): DynamicRegistrationScreen {
	const canvas = document.createElement("canvas");
	canvas.width = 512;
	canvas.height = 880;
	const ctx = canvas.getContext("2d");
	const texture = tracker.trackTex(new THREE.CanvasTexture(canvas));
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 4;

	let lastState = "";

	const draw = (checkedCount: number, pulsePhase: number) => {
		if (!ctx) return;
		const w = 512;
		const h = 880;
		ctx.save();

		const bg = ctx.createLinearGradient(0, 0, 0, h);
		bg.addColorStop(0, "#f8fbff");
		bg.addColorStop(1, "#eaf2fc");
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, w, h);

		ctx.fillStyle = "#dbeafe";
		ctx.beginPath();
		ctx.roundRect(184, 34, 144, 14, 7);
		ctx.fill();

		ctx.fillStyle = "#1d4ed8";
		ctx.font = '800 22px "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.fillText("MG DRIVE", w / 2, 92);

		ctx.fillStyle = "#0f172a";
		ctx.font = '900 44px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.fillText("Գրանցվեք", w / 2, 152);

		const rows = ["Անուն Ազգանուն", "Հեռախոսահամար", "Ուսումնական խումբ"];

		rows.forEach((label, idx) => {
			const y = 212 + idx * 144;
			const active = idx < checkedCount;

			ctx.fillStyle = "#ffffff";
			ctx.strokeStyle = active ? "#2563eb" : "#cbd5e1";
			ctx.lineWidth = active ? 4 : 2;
			ctx.beginPath();
			ctx.roundRect(42, y, w - 84, 114, 24);
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle = active ? "#2563eb" : "#e2e8f0";
			ctx.beginPath();
			ctx.arc(96, y + 57, 25, 0, Math.PI * 2);
			ctx.fill();

			if (active) {
				ctx.strokeStyle = "#ffffff";
				ctx.lineWidth = 5;
				ctx.lineCap = "round";
				ctx.lineJoin = "round";
				ctx.beginPath();
				ctx.moveTo(84, y + 57);
				ctx.lineTo(93, y + 66);
				ctx.lineTo(109, y + 48);
				ctx.stroke();
			}

			ctx.fillStyle = active ? "#0f172a" : "#475569";
			ctx.font = '700 23px "Noto Sans Armenian", "Manrope", sans-serif';
			ctx.textAlign = "left";
			ctx.fillText(label, 142, y + 47);

			ctx.fillStyle = active ? "#93c5fd" : "#e2e8f0";
			ctx.beginPath();
			ctx.roundRect(142, y + 66, active ? 250 : 185, 14, 7);
			ctx.fill();
		});

		const ctaReady = checkedCount >= 3;
		const ctaY = 678;
		const btnGrad = ctx.createLinearGradient(72, ctaY, w - 72, ctaY + 96);
		btnGrad.addColorStop(0, ctaReady ? "#1d4ed8" : "#3b82f6");
		btnGrad.addColorStop(1, ctaReady ? "#2563eb" : "#60a5fa");
		ctx.fillStyle = btnGrad;
		ctx.beginPath();
		ctx.roundRect(72, ctaY, w - 144, 92, 46);
		ctx.fill();

		if (pulsePhase > 0) {
			ctx.strokeStyle = `rgba(37, 99, 235, ${0.35 * pulsePhase})`;
			ctx.lineWidth = 8;
			ctx.beginPath();
			ctx.roundRect(66, ctaY - 6, w - 132, 104, 52);
			ctx.stroke();
		}

		ctx.fillStyle = "#ffffff";
		ctx.font = '800 30px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.fillText("Սկսել", w / 2, ctaY + 56);

		ctx.restore();
		texture.needsUpdate = true;
	};

	draw(2, 0);

	return {
		texture,
		update: (focusProgress: number, elapsed: number) => {
			const checkedCount =
				focusProgress > 0.52 ? 3 : focusProgress > 0.2 ? 2 : Math.floor((elapsed * 0.45) % 2) + 1;
			const pulse = Math.round((0.5 + 0.5 * Math.sin(elapsed * 3.2)) * 4) / 4;
			const key = `${checkedCount}_${pulse}`;
			if (key === lastState) return;
			lastState = key;
			draw(checkedCount, pulse);
		},
	};
}

export function createDriversLicenseCard(tracker: DisposableTracker): DynamicLicenseCard {
	const canvas = document.createElement("canvas");
	canvas.width = 1280;
	canvas.height = 800;
	const ctx = canvas.getContext("2d");
	const texture = tracker.trackTex(new THREE.CanvasTexture(canvas));
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.anisotropy = 8;

	let lastStars = -1;

	const draw = (litStars: number) => {
		if (!ctx) return;
		const w = 1024;
		const h = 640;
		ctx.save();
		ctx.scale(1.25, 1.25);

		const grad = ctx.createLinearGradient(0, 0, w, h);
		grad.addColorStop(0, "#eef5ff");
		grad.addColorStop(0.55, "#ffffff");
		grad.addColorStop(1, "#e2ecff");
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, w, h);

		ctx.strokeStyle = "rgba(37, 99, 235, 0.08)";
		ctx.lineWidth = 2;
		for (let i = 0; i < 14; i++) {
			ctx.beginPath();
			ctx.arc(w * 0.72, h * 0.56, 70 + i * 22, 0, Math.PI * 2);
			ctx.stroke();
		}

		ctx.fillStyle = "#1d4ed8";
		ctx.fillRect(0, 0, w, 108);

		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.roundRect(42, 24, 96, 60, 12);
		ctx.fill();
		ctx.fillStyle = "#1d4ed8";
		ctx.font = '900 32px "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.fillText("AM", 90, 65);

		ctx.fillStyle = "#ffffff";
		ctx.font = '800 36px "Noto Sans Armenian", "Manrope", sans-serif';
		ctx.textAlign = "left";
		ctx.fillText("Վարորդական վկայական", 168, 66);

		for (let i = 0; i < 5; i++) {
			const cx = 490 + i * 74;
			const cy = 186;
			const lit = i < litStars;
			ctx.fillStyle = lit ? "#f59e0b" : "#cbd5e1";
			ctx.beginPath();
			for (let s = 0; s < 10; s++) {
				const r = s % 2 === 0 ? 28 : 12;
				const a = (s * Math.PI) / 5 - Math.PI / 2;
				const px = cx + Math.cos(a) * r;
				const py = cy + Math.sin(a) * r;
				if (s === 0) ctx.moveTo(px, py);
				else ctx.lineTo(px, py);
			}
			ctx.closePath();
			ctx.fill();
		}

		ctx.fillStyle = "#dbeafe";
		ctx.strokeStyle = "#93c5fd";
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.roundRect(62, 162, 246, 314, 24);
		ctx.fill();
		ctx.stroke();

		ctx.fillStyle = "#2563eb";
		ctx.beginPath();
		ctx.arc(185, 276, 54, 0, Math.PI * 2);
		ctx.fill();
		ctx.beginPath();
		ctx.roundRect(102, 344, 166, 118, 42);
		ctx.fill();

		const lines = [360, 310, 260, 220];
		lines.forEach((lw, idx) => {
			ctx.fillStyle = idx === 0 ? "#1e293b" : "#94a3b8";
			ctx.beginPath();
			ctx.roundRect(364, 258 + idx * 54, lw, idx === 0 ? 24 : 16, 8);
			ctx.fill();
		});

		ctx.fillStyle = "#1d4ed8";
		ctx.beginPath();
		ctx.roundRect(364, 492, 118, 72, 18);
		ctx.fill();
		ctx.fillStyle = "#ffffff";
		ctx.font = '900 40px "Manrope", sans-serif';
		ctx.textAlign = "center";
		ctx.fillText("B", 423, 541);

		ctx.fillStyle = "#0f172a";
		ctx.font = '800 34px "Manrope", sans-serif';
		ctx.textAlign = "right";
		ctx.fillText("MG Drive", w - 64, 544);

		ctx.restore();
		texture.needsUpdate = true;
	};

	draw(5);

	return {
		texture,
		update: (focusProgress: number) => {
			const litStars =
				focusProgress <= 0.05 ? 5 : Math.min(5, Math.max(1, Math.ceil(focusProgress * 5)));
			if (litStars === lastStars) return;
			lastStars = litStars;
			draw(litStars);
		},
	};
}
