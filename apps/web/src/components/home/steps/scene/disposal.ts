import * as THREE from "three";

export class DisposableTracker {
	private geometries = new Set<THREE.BufferGeometry>();
	private materials = new Set<THREE.Material>();
	private textures = new Set<THREE.Texture>();

	trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
		this.geometries.add(geo);
		return geo;
	}

	trackMat<T extends THREE.Material>(mat: T): T {
		this.materials.add(mat);
		return mat;
	}

	trackTex<T extends THREE.Texture>(tex: T): T {
		this.textures.add(tex);
		return tex;
	}

	markAllTexturesDirty(): void {
		for (const tex of this.textures) {
			if (tex instanceof THREE.CanvasTexture) {
				tex.needsUpdate = true;
			}
		}
	}

	disposeAll(scene?: THREE.Scene): void {
		if (scene) {
			scene.traverse((obj) => {
				if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
					obj.geometry?.dispose();
					if (Array.isArray(obj.material)) {
						for (const m of obj.material) m.dispose();
					} else if (obj.material) {
						obj.material.dispose();
					}
				}
			});
		}
		for (const geo of this.geometries) geo.dispose();
		for (const mat of this.materials) mat.dispose();
		for (const tex of this.textures) tex.dispose();
		this.geometries.clear();
		this.materials.clear();
		this.textures.clear();
	}
}
