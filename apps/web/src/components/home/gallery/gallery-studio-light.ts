import * as THREE from "three";

export interface GalleryStudioLight {
	update: (isDark: boolean) => void;
	dispose: () => void;
}

function createStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
	const envScene = new THREE.Scene();
	envScene.background = new THREE.Color(0xdbeafe);

	const addPanel = (
		w: number,
		h: number,
		pos: [number, number, number],
		color: number,
		intensity: number,
	) => {
		const mat = new THREE.MeshBasicMaterial({
			color: new THREE.Color(color).multiplyScalar(intensity),
			side: THREE.DoubleSide,
		});
		const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
		mesh.position.set(...pos);
		mesh.lookAt(0, 0, 0);
		envScene.add(mesh);
	};

	addPanel(16, 7, [0, 10, 0], 0xffffff, 2.2);
	addPanel(12, 4, [-9, 4, 7], 0xf0f6ff, 1.7);
	addPanel(12, 4, [9, 4, 7], 0xffffff, 1.85);
	addPanel(16, 3.5, [0, 3, -10], 0x93c5fd, 1.4);
	addPanel(20, 20, [0, -5, 0], 0x64748b, 0.7);

	const pmrem = new THREE.PMREMGenerator(renderer);
	const tex = pmrem.fromScene(envScene, 0.04).texture;
	pmrem.dispose();

	envScene.traverse((obj) => {
		if (obj instanceof THREE.Mesh) {
			obj.geometry.dispose();
			if (Array.isArray(obj.material)) {
				for (const m of obj.material) m.dispose();
			} else {
				obj.material.dispose();
			}
		}
	});

	return tex;
}

export function createGalleryStudioLight(
	renderer: THREE.WebGLRenderer,
	scene: THREE.Scene,
): GalleryStudioLight {
	const envTex = createStudioEnv(renderer);
	scene.environment = envTex;
	scene.environmentIntensity = 1.05;

	const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.2);
	keyLight.position.set(8, 12, 10);
	scene.add(keyLight);

	const rimLight = new THREE.DirectionalLight(0xc4dcff, 0.95);
	rimLight.position.set(-9, 6, -8);
	scene.add(rimLight);

	const hemiLight = new THREE.HemisphereLight(0xf0f6ff, 0x5b6778, 1.0);
	scene.add(hemiLight);

	let lastDark: boolean | null = null;

	const update = (isDark: boolean) => {
		if (isDark === lastDark) return;
		lastDark = isDark;
		scene.environmentIntensity = isDark ? 1.25 : 1.05;
		rimLight.intensity = isDark ? 1.45 : 0.95;
		hemiLight.intensity = isDark ? 0.8 : 1.0;
	};

	const dispose = () => {
		scene.remove(keyLight, rimLight, hemiLight);
		scene.environment = null;
		envTex.dispose();
	};

	return { update, dispose };
}
