import * as THREE from "three";
import type { DisposableTracker } from "./disposal";

export interface StudioEnvironment {
	renderer: THREE.WebGLRenderer;
	scene: THREE.Scene;
	camera: THREE.PerspectiveCamera;
	resize: (width: number, height: number) => void;
	rebuildPmremEnv: () => void;
	disposeEnv: () => void;
}

function createStudioPmremEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
	const envScene = new THREE.Scene();
	envScene.background = new THREE.Color(0xc5d4e2);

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

	addPanel(24, 10, [0, 14, 0], [0, 0, 0], 0xffffff, 2.2);
	addPanel(16, 4, [-14, 5, 6], [0, 0.5, 0], 0xdbeafe, 1.85);
	addPanel(16, 4, [14, 5, -6], [0, 0.5, 0], 0xfff8eb, 1.95);
	addPanel(28, 28, [0, -5, 0], [0, 0, 0], 0x9fb0c2, 0.9);

	const pmrem = new THREE.PMREMGenerator(renderer);
	pmrem.compileEquirectangularShader();
	const rt = pmrem.fromScene(envScene, 0.04);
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

function createSkyBackdropTexture(tracker: DisposableTracker): THREE.CanvasTexture {
	const canvas = document.createElement("canvas");
	canvas.width = 16;
	canvas.height = 512;
	const ctx = canvas.getContext("2d");
	if (ctx) {
		const grad = ctx.createLinearGradient(0, 0, 0, 512);
		grad.addColorStop(0.0, "#a4b6c9");
		grad.addColorStop(0.35, "#bccad8");
		grad.addColorStop(0.68, "#d5e0ea");
		grad.addColorStop(1.0, "#dde6ef");
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, 16, 512);
	}
	const tex = tracker.trackTex(new THREE.CanvasTexture(canvas));
	tex.colorSpace = THREE.SRGBColorSpace;
	return tex;
}

export function createStudioEnvironment(
	container: HTMLElement,
	tracker: DisposableTracker,
): StudioEnvironment {
	const width = Math.max(container.clientWidth, 1);
	const height = Math.max(container.clientHeight, 1);
	const isMobile = width < 768;

	const renderer = new THREE.WebGLRenderer({
		antialias: !isMobile,
		alpha: false,
		powerPreference: "high-performance",
	});
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25));
	renderer.setSize(width, height, false);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.06;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;
	renderer.shadowMap.autoUpdate = false;
	renderer.shadowMap.needsUpdate = true;
	renderer.domElement.style.width = "100%";
	renderer.domElement.style.height = "100%";
	renderer.domElement.style.display = "block";
	container.appendChild(renderer.domElement);

	const scene = new THREE.Scene();
	scene.background = createSkyBackdropTexture(tracker);
	scene.fog = new THREE.Fog(0xd4e0eb, 60, 132);

	let envRt = createStudioPmremEnv(renderer);
	scene.environment = envRt.texture;
	scene.environmentIntensity = 1.05;

	const rebuildPmremEnv = () => {
		const nextRt = createStudioPmremEnv(renderer);
		envRt.dispose();
		envRt = nextRt;
		scene.environment = envRt.texture;
	};
	const disposeEnv = () => {
		envRt.dispose();
	};

	const initialFov = width < 640 ? 44 : width < 1024 ? 38 : 34;
	const camera = new THREE.PerspectiveCamera(initialFov, width / height, 0.25, 160);

	// Warm studio key light casting crisp diorama shadows
	const keyLight = new THREE.DirectionalLight(0xfff9f0, 2.2);
	keyLight.position.set(16, 26, 18);
	keyLight.castShadow = true;
	keyLight.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
	keyLight.shadow.camera.near = 4;
	keyLight.shadow.camera.far = 75;
	keyLight.shadow.camera.left = -19;
	keyLight.shadow.camera.right = 19;
	keyLight.shadow.camera.top = 16;
	keyLight.shadow.camera.bottom = -16;
	keyLight.shadow.bias = -0.0005;
	keyLight.shadow.normalBias = 0.03;
	scene.add(keyLight);

	const hemiLight = new THREE.HemisphereLight(0xf3f8ff, 0x94a6ba, 1.25);
	scene.add(hemiLight);

	const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.7);
	rimLight.position.set(-16, 14, -18);
	scene.add(rimLight);

	// Seamless studio floor sweep receiving soft shadows
	const floorGeo = tracker.trackGeo(new THREE.CircleGeometry(95, 64));
	const floorMat = tracker.trackMat(
		new THREE.MeshStandardMaterial({
			color: 0xcbd7e3,
			roughness: 0.94,
			metalness: 0.02,
		}),
	);
	const floorMesh = new THREE.Mesh(floorGeo, floorMat);
	floorMesh.rotation.x = -Math.PI / 2;
	floorMesh.position.y = 0;
	floorMesh.receiveShadow = true;
	scene.add(floorMesh);

	const resize = (nextW: number, nextH: number) => {
		const w = Math.max(1, nextW);
		const h = Math.max(1, nextH);
		camera.aspect = w / h;
		camera.fov = w < 640 ? 44 : w < 1024 ? 38 : 34;
		camera.updateProjectionMatrix();
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1 : 1.25));
		renderer.setSize(w, h, false);
	};

	return { renderer, scene, camera, resize, rebuildPmremEnv, disposeEnv };
}
