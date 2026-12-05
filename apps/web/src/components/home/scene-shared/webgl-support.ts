let cachedWebGLSupport: boolean | null = null;

/** Probes WebGL support silently so Three.js never logs WebGLRenderer errors when unavailable. */
export function isWebGLAvailable(): boolean {
	if (typeof window === "undefined" || typeof document === "undefined") return false;
	if (cachedWebGLSupport !== null) return cachedWebGLSupport;
	try {
		const canvas = document.createElement("canvas");
		const gl =
			canvas.getContext("webgl2", { powerPreference: "high-performance" }) ||
			canvas.getContext("webgl", { powerPreference: "high-performance" });
		cachedWebGLSupport = Boolean(gl);
		if (gl && "getExtension" in gl) {
			(gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
		}
	} catch {
		cachedWebGLSupport = false;
	}
	return cachedWebGLSupport;
}
