import * as THREE from "three";
import type { GalleryCard } from "../gallery-data";
import { GALLERY_PHASES } from "./gallery-config";
import {
	CARD_H,
	CARD_STEP,
	CARD_W,
	clamp01,
	FRAGMENT_SHADER,
	MIN_RIBBON_SLOTS,
	SEGS_X,
	SEGS_Y,
	type SplineLut,
	sampleSpline,
	VERTEX_SHADER,
} from "./gallery-ribbon-spline";

export interface CardUniforms {
	uTexture: { value: THREE.Texture | null };
	uHasTexture: { value: number };
	uImageRes: { value: THREE.Vector2 };
	uPlaneRes: { value: THREE.Vector2 };
	uCornerRadius: { value: number };
	uOpacity: { value: number };
	uIsDark: { value: number };
}

export interface CardEntry {
	mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
	geometry: THREE.PlaneGeometry;
	material: THREE.ShaderMaterial;
	uniforms: CardUniforms;
	card: GalleryCard;
	slot: number;
	itemIndex: number;
	hover: number;
}

export interface RibbonCardsSystem {
	entries: CardEntry[];
	meshes: THREE.Mesh[];
	meshToEntry: Map<THREE.Object3D, CardEntry>;
	update: (params: {
		smoothP: number;
		smoothManual: number;
		dt: number;
		darkVal: number;
		hoveredSlot: number;
	}) => void;
	dispose: () => void;
}

export function createRibbonCards(
	scene: THREE.Scene,
	renderer: THREE.WebGLRenderer,
	items: GalleryCard[],
	splineLut: SplineLut,
	initialDark: boolean,
): RibbonCardsSystem {
	const totalItems = items.length;
	const ribbonCount = Math.max(totalItems, MIN_RIBBON_SLOTS);
	const maxAnisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
	let disposed = false;

	const isCrossOriginUrl = (url: string): boolean => {
		if (typeof window === "undefined") return false;
		try {
			return new URL(url, window.location.href).origin !== window.location.origin;
		} catch {
			return false;
		}
	};

	const loadedTextures: Array<THREE.Texture | null> = new Array(totalItems).fill(null);
	const loadedRes: Array<[number, number]> = items.map(() => [16, 10]);
	const entries: CardEntry[] = [];
	const meshToEntry = new Map<THREE.Object3D, CardEntry>();

	for (let slot = 0; slot < ribbonCount; slot += 1) {
		const itemIndex = slot % totalItems;
		const item = items[itemIndex];
		if (!item) continue;

		const uniforms: CardUniforms = {
			uTexture: { value: null },
			uHasTexture: { value: 0 },
			uImageRes: { value: new THREE.Vector2(16, 10) },
			uPlaneRes: { value: new THREE.Vector2(CARD_W, CARD_H) },
			uCornerRadius: { value: 0.02 },
			uOpacity: { value: 1 },
			uIsDark: { value: initialDark ? 1 : 0 },
		};
		const material = new THREE.ShaderMaterial({
			vertexShader: VERTEX_SHADER,
			fragmentShader: FRAGMENT_SHADER,
			transparent: true,
			depthTest: true,
			depthWrite: true,
			side: THREE.DoubleSide,
			uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
		});

		const geometry = new THREE.PlaneGeometry(1, 1, SEGS_X, SEGS_Y);
		const mesh = new THREE.Mesh(geometry, material);
		scene.add(mesh);

		const entry: CardEntry = {
			mesh,
			geometry,
			material,
			uniforms,
			card: item,
			slot,
			itemIndex,
			hover: 0,
		};
		entries.push(entry);
		meshToEntry.set(mesh, entry);
	}

	items.forEach((item, itemIndex) => {
		const img = new Image();
		if (isCrossOriginUrl(item.img)) {
			img.crossOrigin = "anonymous";
		}
		img.decoding = "async";
		img.onload = () => {
			if (disposed) return;
			const texture = new THREE.Texture(img);
			texture.colorSpace = THREE.SRGBColorSpace;
			texture.anisotropy = maxAnisotropy;
			texture.minFilter = THREE.LinearMipmapLinearFilter;
			texture.magFilter = THREE.LinearFilter;
			texture.generateMipmaps = true;
			texture.needsUpdate = true;
			loadedTextures[itemIndex] = texture;
			if (img.naturalWidth && img.naturalHeight) {
				loadedRes[itemIndex] = [img.naturalWidth, img.naturalHeight];
			}
			for (const entry of entries) {
				if (entry.itemIndex !== itemIndex) continue;
				entry.uniforms.uTexture.value = texture;
				entry.uniforms.uHasTexture.value = 1;
				const res = loadedRes[itemIndex];
				if (res) entry.uniforms.uImageRes.value.set(res[0], res[1]);
			}
		};
		img.onerror = () => {
			// Keep neutral fallback card if image fails to load.
		};
		img.src = item.img;
	});

	const colPos = new THREE.Vector3();
	const colUp = new THREE.Vector3();
	const colNormal = new THREE.Vector3();
	const vertPos = new THREE.Vector3();
	let lastHeadDist = Number.NaN;
	let lastDarkVal = -1;
	const lastEntryHover = new Float32Array(entries.length).fill(-1);

	const update: RibbonCardsSystem["update"] = ({
		smoothP,
		smoothManual,
		dt,
		darkVal,
		hoveredSlot,
	}) => {
		const hoverAlpha = 1 - Math.exp(-dt * 10);
		const isRibbonPhase =
			smoothP >= GALLERY_PHASES.ribbonStart && smoothP < GALLERY_PHASES.ribbonEnd + 0.01;

		if (!isRibbonPhase) {
			for (let idx = 0; idx < entries.length; idx += 1) {
				const entry = entries[idx];
				if (!entry) continue;
				entry.mesh.visible = false;
				entry.hover = THREE.MathUtils.lerp(entry.hover, 0, hoverAlpha);
				lastEntryHover[idx] = -1;
			}
			lastHeadDist = Number.NaN;
			return;
		}

		const travel = clamp01(
			(smoothP - GALLERY_PHASES.ribbonStart) /
				(GALLERY_PHASES.ribbonEnd - GALLERY_PHASES.ribbonStart),
		);
		const trainLen = ribbonCount * CARD_STEP;
		const headDist =
			THREE.MathUtils.lerp(
				-CARD_W * 1.65,
				splineLut.totalLength + trainLen + CARD_W * 0.6,
				travel,
			) +
			smoothManual * CARD_STEP * 1.4;

		const headMoved = Math.abs(headDist - lastHeadDist) > 1e-4;
		const darkChanged = darkVal !== lastDarkVal;

		for (let idx = 0; idx < entries.length; idx += 1) {
			const entry = entries[idx];
			if (!entry) continue;
			const sCenter = headDist - entry.slot * CARD_STEP;
			if (sCenter < -CARD_W * 1.5 || sCenter > splineLut.totalLength + CARD_W * 1.5) {
				entry.mesh.visible = false;
				entry.hover = THREE.MathUtils.lerp(entry.hover, 0, hoverAlpha);
				lastEntryHover[idx] = -1;
				continue;
			}

			const targetHover = entry.slot === hoveredSlot ? 1 : 0;
			entry.hover = THREE.MathUtils.lerp(entry.hover, targetHover, hoverAlpha);
			const prevHover = lastEntryHover[idx] ?? -1;
			const hoverChanged = Math.abs(entry.hover - prevHover) > 1e-4;
			const needsGeoUpdate = !entry.mesh.visible || headMoved || hoverChanged;

			if (needsGeoUpdate) {
				const posAttr = entry.geometry.getAttribute("position") as THREE.BufferAttribute;
				const cardHeight = CARD_H * (1 + entry.hover * 0.035);
				const hoverLift = entry.hover * 0.22;
				let centerZ = 0;

				for (let ix = 0; ix <= SEGS_X; ix += 1) {
					const lx = ix / SEGS_X - 0.5;
					const s = sCenter - lx * CARD_W;
					sampleSpline(splineLut, s, colPos, colUp, colNormal);
					if (ix === SEGS_X >> 1) centerZ = colPos.z;

					for (let iy = 0; iy <= SEGS_Y; iy += 1) {
						const ly = 0.5 - iy / SEGS_Y;
						const vIdx = iy * (SEGS_X + 1) + ix;
						vertPos
							.copy(colPos)
							.addScaledVector(colUp, ly * cardHeight)
							.addScaledVector(colNormal, hoverLift);
						posAttr.setXYZ(vIdx, vertPos.x, vertPos.y, vertPos.z);
					}
				}

				posAttr.needsUpdate = true;
				entry.geometry.computeBoundingSphere();
				entry.mesh.renderOrder = Math.round((centerZ + 20) * 100);
				entry.uniforms.uPlaneRes.value.set(CARD_W, cardHeight);
				lastEntryHover[idx] = entry.hover;
			}

			entry.mesh.visible = true;
			entry.uniforms.uOpacity.value = 1;
			if (darkChanged || needsGeoUpdate) entry.uniforms.uIsDark.value = darkVal;
		}
		lastHeadDist = headDist;
		lastDarkVal = darkVal;
	};

	const dispose = () => {
		disposed = true;
		for (const entry of entries) {
			entry.geometry.dispose();
			entry.material.dispose();
		}
		for (const texture of loadedTextures) texture?.dispose();
	};

	return {
		entries,
		meshes: entries.map((e) => e.mesh),
		meshToEntry,
		update,
		dispose,
	};
}
