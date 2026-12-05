import * as THREE from "three";

export function createBotanicalLeafClusterTexture(): THREE.CanvasTexture {
	const size = 256;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");

	if (ctx) {
		ctx.clearRect(0, 0, size, size);
		let s = 7731;
		const rand = () => {
			s = (s * 16807) % 2147483647;
			return (s - 1) / 2147483646;
		};

		ctx.strokeStyle = "#3f2e21";
		ctx.lineCap = "round";
		for (let t = 0; t < 7; t++) {
			const ang = (t / 7) * Math.PI * 2 + rand() * 0.4;
			const len = 48 + rand() * 38;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(size / 2, size / 2);
			ctx.lineTo(size / 2 + Math.cos(ang) * len, size / 2 + Math.sin(ang) * len);
			ctx.stroke();
		}

		const palette = ["#1f4520", "#285626", "#31682c", "#3f7c33", "#4f8e3d", "#639f49", "#76ae56"];
		for (let i = 0; i < 110; i++) {
			const layer = i / 110;
			const ang = rand() * Math.PI * 2;
			const dist = Math.sqrt(rand()) * 94;
			const cx = size / 2 + Math.cos(ang) * dist;
			const cy = size / 2 + Math.sin(ang) * dist;
			const rot = ang + (rand() - 0.5) * 1.6;
			const leafLen = 12 + rand() * 14;
			const leafW = leafLen * (0.42 + rand() * 0.16);
			const colorIdx = Math.min(
				palette.length - 1,
				Math.floor(layer * (palette.length - 1) + rand() * 1.4),
			);

			ctx.save();
			ctx.translate(cx, cy);
			ctx.rotate(rot);
			ctx.fillStyle = palette[colorIdx] ?? "#3f7c33";
			ctx.beginPath();
			ctx.moveTo(-leafLen * 0.5, 0);
			ctx.quadraticCurveTo(0, -leafW, leafLen * 0.55, 0);
			ctx.quadraticCurveTo(0, leafW, -leafLen * 0.5, 0);
			ctx.closePath();
			ctx.fill();
			ctx.restore();
		}
	}

	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 2;
	return tex;
}

export function createBarkTexture(): THREE.CanvasTexture {
	const w = 128;
	const h = 256;
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.fillStyle = "#4d3c2f";
		ctx.fillRect(0, 0, w, h);
		let s = 3311;
		const rand = () => {
			s = (s * 16807) % 2147483647;
			return (s - 1) / 2147483646;
		};
		for (let i = 0; i < 120; i++) {
			const x = rand() * w;
			const y = rand() * h;
			const rw = 1.5 + rand() * 4;
			const rh = 18 + rand() * 46;
			ctx.fillStyle = rand() > 0.45 ? "rgba(32, 22, 16, 0.42)" : "rgba(116, 94, 75, 0.28)";
			ctx.fillRect(x, y, rw, rh);
		}
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = THREE.RepeatWrapping;
	tex.wrapT = THREE.RepeatWrapping;
	return tex;
}

export function createStopSignTexture(): THREE.CanvasTexture {
	const size = 256;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		ctx.clearRect(0, 0, size, size);
		const cx = size / 2;
		const cy = size / 2;
		const drawOctagon = (r: number) => {
			ctx.beginPath();
			for (let i = 0; i < 8; i++) {
				const angle = Math.PI / 8 + (i * Math.PI) / 4;
				const x = cx + Math.cos(angle) * r;
				const y = cy + Math.sin(angle) * r;
				if (i === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.closePath();
		};
		drawOctagon(122);
		ctx.fillStyle = "#c81e1e";
		ctx.fill();
		drawOctagon(110);
		ctx.lineWidth = 7;
		ctx.strokeStyle = "#f8fafc";
		ctx.stroke();
		ctx.fillStyle = "#ffffff";
		ctx.font = '900 66px "Manrope", system-ui, sans-serif';
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("STOP", cx, cy + 3);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

export function createArchitecturalGlassTexture(): THREE.CanvasTexture {
	const w = 256;
	const h = 256;
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const g = ctx.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, "#3a536d");
		g.addColorStop(0.55, "#26384d");
		g.addColorStop(1, "#1c2a3a");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);

		ctx.fillStyle = "rgba(255, 241, 214, 0.10)";
		ctx.fillRect(10, 12, 50, 96);
		ctx.fillRect(138, 138, 52, 98);
		ctx.fillStyle = "rgba(210, 232, 255, 0.12)";
		ctx.fillRect(74, 12, 52, 96);
		ctx.fillRect(198, 12, 48, 96);

		ctx.fillStyle = "#2b3544";
		for (let x = 0; x <= w; x += 64) {
			ctx.fillRect(x - 3, 0, 6, h);
		}
		ctx.fillRect(0, 0, w, 8);
		ctx.fillRect(0, 124, w, 10);
		ctx.fillRect(0, h - 8, w, 8);
	}
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = THREE.RepeatWrapping;
	tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(2, 2);
	tex.anisotropy = 4;
	return tex;
}
