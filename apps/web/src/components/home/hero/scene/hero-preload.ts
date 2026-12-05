let sedanBufferPromise: Promise<ArrayBuffer> | null = null;
let controllerModulePromise: Promise<typeof import("./hero-scene-controller")> | null = null;
let dracoWarmed = false;

export function getSedanGlbBuffer(): Promise<ArrayBuffer> {
	if (!sedanBufferPromise) {
		sedanBufferPromise = fetch("/models/sedan.glb")
			.then((res) => {
				if (!res.ok) throw new Error(`Failed to fetch sedan.glb: ${res.status}`);
				return res.arrayBuffer();
			})
			.catch((err) => {
				sedanBufferPromise = null;
				throw err;
			});
	}
	return sedanBufferPromise;
}

export function loadHeroControllerModule() {
	if (!controllerModulePromise) {
		controllerModulePromise = import("./hero-scene-controller").catch((err) => {
			controllerModulePromise = null;
			throw err;
		});
	}
	return controllerModulePromise;
}

export function preloadHeroAssets(): void {
	if (typeof window === "undefined") return;
	void getSedanGlbBuffer();
	void loadHeroControllerModule();
	if (!dracoWarmed) {
		dracoWarmed = true;
		void fetch("/draco/draco_wasm_wrapper.js").catch(() => {});
		void fetch("/draco/draco_decoder.wasm").catch(() => {});
		void import("../../scene-shared/sedan-glb-cache")
			.then((m) => m.preloadDecodedSedanTemplate())
			.catch(() => {});
	}
}

function shouldEagerlyPreloadHero(): boolean {
	if (typeof window === "undefined") return false;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
	if (window.innerWidth < 768) return false;
	const conn = (
		navigator as Navigator & {
			connection?: { saveData?: boolean; effectiveType?: string };
		}
	).connection;
	if (conn?.saveData) return false;
	if (conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return false;
	return true;
}

if (shouldEagerlyPreloadHero()) {
	preloadHeroAssets();
}
