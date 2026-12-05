import * as THREE from "three";

export interface StudioRig {
	renderer: THREE.WebGLRenderer;
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	rimLight: THREE.DirectionalLight;
	invalidateShadow: () => void;
	resize: (width: number, height: number) => void;
	setQuality: (scale: number) => number;
	dispose: () => void;
}

function createCoastalDaylightEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
	const envScene = new THREE.Scene();
	envScene.background = new THREE.Color(0x9bc8f5);

	const addPanel = (
		w: number,
		h: number,
		pos: [number, number, number],
		lookAt: [number, number, number],
		color: number,
		intensity: number,
	) => {
		const mat = new THREE.MeshBasicMaterial({
			color: new THREE.Color(color).multiplyScalar(intensity),
			side: THREE.DoubleSide,
		});
		const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
		mesh.position.set(...pos);
		mesh.lookAt(...lookAt);
		envScene.add(mesh);
	};

	addPanel(18, 8, [0, 10, 0], [0, 0, 0], 0xf4faff, 2.3);
	addPanel(5, 5, [7, 7.5, -11], [0, 0.5, 0], 0xfff3d6, 3.6);
	addPanel(14, 3.5, [3, 7, 9], [0, 0.6, 0], 0xe8f4ff, 1.9);
	addPanel(16, 2.6, [-10, 3.0, 0], [0, 0.8, 0], 0xd9ecff, 1.85);
	addPanel(16, 2.6, [10, 3.0, 0], [0, 0.8, 0], 0xffffff, 2.1);
	addPanel(22, 3.2, [0, 0.8, -12], [0, 0.7, 0], 0x4ca8d6, 1.35);
	addPanel(26, 26, [0, -4, 0], [0, 0, 0], 0x4e5c70, 0.75);

	const pmrem = new THREE.PMREMGenerator(renderer);
	const rt = pmrem.fromScene(envScene, 0.035);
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

	return rt;
}

function basePixelRatio(isMobile: boolean): number {
	return Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25);
}

export function createStudioRig(container: HTMLElement): StudioRig {
	const width = Math.max(container.clientWidth, 1);
	const height = Math.max(container.clientHeight, 1);
	const isMobile = width < 768;

	const renderer = new THREE.WebGLRenderer({
		antialias: true,
		alpha: false,
		powerPreference: "high-performance",
	});
	renderer.setPixelRatio(basePixelRatio(isMobile));
	renderer.setSize(width, height);
	renderer.setClearColor(0x9bc8f5, 1);
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.04;
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;
	renderer.shadowMap.autoUpdate = false;
	renderer.shadowMap.needsUpdate = true;
	renderer.domElement.style.width = "100%";
	renderer.domElement.style.height = "100%";
	renderer.domElement.style.display = "block";
	container.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	scene.fog = new THREE.Fog(0xc6e0f7, 48, 185);
	const envRt = createCoastalDaylightEnv(renderer);
	scene.environment = envRt.texture;
	scene.environmentIntensity = 1.1;

	const camera = new THREE.PerspectiveCamera(28, width / height, 0.15, 360);

	const keyLight = new THREE.DirectionalLight(0xfff7e8, 2.55);
	keyLight.position.set(14, 20, -10);
	keyLight.castShadow = true;
	const shadowSize = isMobile ? 512 : 1024;
	keyLight.shadow.mapSize.set(shadowSize, shadowSize);
	keyLight.shadow.camera.near = 2;
	keyLight.shadow.camera.far = 65;
	keyLight.shadow.camera.left = -20;
	keyLight.shadow.camera.right = 18;
	keyLight.shadow.camera.top = 24;
	keyLight.shadow.camera.bottom = -14;
	keyLight.shadow.bias = -0.0003;
	keyLight.shadow.normalBias = 0.024;
	scene.add(keyLight);

	const rimLight = new THREE.DirectionalLight(0xbcdbff, 0.9);
	rimLight.position.set(-8, 6.5, 10);
	scene.add(rimLight);

	scene.add(new THREE.HemisphereLight(0xdff0ff, 0x62748a, 0.95));

	const invalidateShadow = () => {
		renderer.shadowMap.needsUpdate = true;
	};

	let qualityScale = 1;
	const setQuality = (scale: number): number => {
		qualityScale = Math.max(0.6, Math.min(1, scale));
		renderer.setPixelRatio(basePixelRatio(container.clientWidth < 768) * qualityScale);
		renderer.setSize(Math.max(container.clientWidth, 1), Math.max(container.clientHeight, 1));
		return qualityScale;
	};

	const resize = (w: number, h: number) => {
		const safeW = Math.max(w, 1);
		const safeH = Math.max(h, 1);
		camera.aspect = safeW / safeH;
		camera.updateProjectionMatrix();
		renderer.setPixelRatio(basePixelRatio(safeW < 768) * qualityScale);
		renderer.setSize(safeW, safeH);
	};

	const dispose = () => {
		envRt.dispose();
		renderer.dispose();
		if (renderer.domElement.parentNode === container) {
			container.removeChild(renderer.domElement);
		}
	};

	return { renderer, scene, camera, rimLight, invalidateShadow, resize, setQuality, dispose };
}
