import * as THREE from "three";

const SUN_DIR = new THREE.Vector3(0.45, 0.36, -0.82).normalize();

export function createCoastalSkyDome(): THREE.Mesh {
	const skyMat = new THREE.ShaderMaterial({
		side: THREE.BackSide,
		depthWrite: false,
		fog: false,
		uniforms: {
			uSunDir: { value: SUN_DIR.clone() },
		},
		vertexShader: `
			varying vec3 vWorldDir;
			void main() {
				vec4 wp = modelMatrix * vec4(position, 1.0);
				vWorldDir = normalize(position);
				gl_Position = projectionMatrix * viewMatrix * wp;
			}
		`,
		fragmentShader: `
			uniform vec3 uSunDir;
			varying vec3 vWorldDir;

			float hash(vec2 p) {
				vec3 p3 = fract(vec3(p.xyx) * 0.1031);
				p3 += dot(p3, p3.yzx + 33.33);
				return fract((p3.x + p3.y) * p3.z);
			}
			float noise(vec2 p) {
				vec2 i = floor(p);
				vec2 f = fract(p);
				f = f * f * (3.0 - 2.0 * f);
				return mix(
					mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
					mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
					f.y
				);
			}
			float fbm2(vec2 p) {
				return 0.62 * noise(p) + 0.38 * noise(p * 2.07 + vec2(17.1, 9.2));
			}

			void main() {
				vec3 dir = normalize(vWorldDir);
				float h = clamp(dir.y, 0.0, 1.0);

				vec3 zenith = vec3(0.19, 0.48, 0.84);
				vec3 midSky = vec3(0.49, 0.74, 0.96);
				vec3 horizon = vec3(0.84, 0.92, 0.99);

				vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.24, h));
				col = mix(col, zenith, smoothstep(0.22, 0.78, h));

				float sunDot = max(dot(dir, uSunDir), 0.0);
				col += vec3(1.0, 0.94, 0.82) * pow(sunDot, 10.0) * 0.28;
				col += vec3(1.0, 0.98, 0.92) * pow(sunDot, 180.0) * 0.95;

				if (dir.y > 0.03) {
					vec2 cloudUv = dir.xz / (dir.y + 0.18) * 1.25;
					float c = fbm2(cloudUv + vec2(2.4, -1.3));
					float cloudMask = smoothstep(0.50, 0.78, c) * smoothstep(0.03, 0.22, dir.y) * (1.0 - smoothstep(0.55, 0.95, dir.y));
					vec3 cloudCol = mix(vec3(0.92, 0.96, 1.0), vec3(1.0, 0.99, 0.96), pow(sunDot, 2.0));
					col = mix(col, cloudCol, cloudMask * 0.72);
				}

				gl_FragColor = vec4(col, 1.0);
			}
		`,
	});
	const sky = new THREE.Mesh(new THREE.SphereGeometry(240, 24, 16), skyMat);
	sky.frustumCulled = false;
	sky.matrixAutoUpdate = false;
	sky.updateMatrix();
	return sky;
}

export function createCoastalSea(): { mesh: THREE.Mesh; uniformTime: { value: number } } {
	const uniformTime = { value: 0 };
	const seaMat = new THREE.ShaderMaterial({
		uniforms: {
			uTime: uniformTime,
			uSunDir: { value: SUN_DIR.clone() },
			uFogColor: { value: new THREE.Color(0xc6e0f7) },
			uFogNear: { value: 52.0 },
			uFogFar: { value: 195.0 },
		},
		vertexShader: `
			varying vec3 vWorldPos;
			varying float vViewDist;
			void main() {
				vec4 wp = modelMatrix * vec4(position, 1.0);
				vWorldPos = wp.xyz;
				vec4 mv = viewMatrix * wp;
				vViewDist = -mv.z;
				gl_Position = projectionMatrix * mv;
			}
		`,
		fragmentShader: `
			uniform float uTime;
			uniform vec3 uSunDir;
			uniform vec3 uFogColor;
			uniform float uFogNear;
			uniform float uFogFar;

			varying vec3 vWorldPos;
			varying float vViewDist;

			void main() {
				vec2 p = vWorldPos.xz;
				float t = uTime;

				float ph1 = p.x * 0.42 + p.y * 0.28 + t * 1.15;
				float ph2 = p.x * -0.31 + p.y * 0.56 + t * 1.45;
				float ph3 = p.x * 0.95 + p.y * -0.74 - t * 1.90;
				float ph4 = p.x * 1.85 + p.y * 1.62 + t * 2.55;

				float h0 = sin(ph1) * 0.045 + sin(ph2) * 0.035 + sin(ph3) * 0.018 + sin(ph4) * 0.009;
				float c1 = cos(ph1) * 0.045;
				float c2 = cos(ph2) * 0.035;
				float c3 = cos(ph3) * 0.018;
				float c4 = cos(ph4) * 0.009;

				float dhdx = c1 * 0.42 + c2 * -0.31 + c3 * 0.95 + c4 * 1.85;
				float dhdz = c1 * 0.28 + c2 * 0.56 + c3 * -0.74 + c4 * 1.62;
				vec3 N = normalize(vec3(-dhdx, 0.95, -dhdz));

				vec3 V = normalize(cameraPosition - vWorldPos);
				float ndotv = clamp(dot(N, V), 0.0, 1.0);
				float fresnel = 0.04 + 0.96 * pow(1.0 - ndotv, 4.2);

				float distFromSeawall = max(0.0, -8.8 - vWorldPos.z);
				float depthT = smoothstep(0.0, 38.0, distFromSeawall);
				vec3 shallowCol = vec3(0.09, 0.53, 0.68);
				vec3 deepCol = vec3(0.03, 0.22, 0.46);
				vec3 waterBase = mix(shallowCol, deepCol, depthT);

				vec3 R = reflect(-V, N);
				float skyT = smoothstep(0.0, 0.55, clamp(R.y, 0.0, 1.0));
				vec3 skyRefl = mix(vec3(0.76, 0.89, 0.99), vec3(0.26, 0.56, 0.88), skyT);

				vec3 col = mix(waterBase, skyRefl, clamp(fresnel * 0.88, 0.0, 0.92));

				vec3 H = normalize(uSunDir + V);
				float specBroad = pow(max(dot(N, H), 0.0), 48.0) * 0.42;
				float specSharp = pow(max(dot(N, H), 0.0), 320.0) * 1.95;
				col += vec3(1.0, 0.96, 0.86) * (specBroad + specSharp);

				float shoreBand = 1.0 - smoothstep(0.0, 2.4, distFromSeawall);
				float foamWave = sin(vWorldPos.x * 0.9 + t * 1.6) * 0.5 + 0.5;
				float foam = shoreBand * smoothstep(0.32, 0.85, shoreBand + foamWave * 0.35 + h0 * 4.5);
				col = mix(col, vec3(0.92, 0.97, 1.0), foam * 0.58);

				float fogFactor = smoothstep(uFogNear, uFogFar, vViewDist);
				col = mix(col, uFogColor, fogFactor);

				gl_FragColor = vec4(col, 1.0);
			}
		`,
	});

	const seaGeo = new THREE.PlaneGeometry(420, 220, 1, 1);
	seaGeo.rotateX(-Math.PI / 2);
	const mesh = new THREE.Mesh(seaGeo, seaMat);
	mesh.position.set(0, -0.58, -118.0);
	mesh.matrixAutoUpdate = false;
	mesh.updateMatrix();
	return { mesh, uniformTime };
}

export function createDistantCoastalHills(): THREE.Group {
	const group = new THREE.Group();
	const hillMat = new THREE.MeshBasicMaterial({ color: 0x9ec0e0, fog: false });
	const specs: [number, number, number, number][] = [
		[-78, -148, 65, 11],
		[-18, -158, 82, 14.5],
		[56, -152, 74, 12.5],
		[118, -144, 58, 9.5],
	];
	const baseGeo = new THREE.ConeGeometry(1, 1, 7);
	for (const [x, z, r, h] of specs) {
		const mesh = new THREE.Mesh(baseGeo, hillMat);
		mesh.position.set(x, h * 0.32 - 1.5, z);
		mesh.scale.set(r * 1.35, h, r * 0.55);
		mesh.matrixAutoUpdate = false;
		mesh.updateMatrix();
		group.add(mesh);
	}
	return group;
}

export function createCoastalPromenadeRailing(
	zPos: number,
	startX: number,
	endX: number,
): THREE.Group {
	const group = new THREE.Group();
	const length = endX - startX;
	const midX = (startX + endX) / 2;

	const stoneMat = new THREE.MeshStandardMaterial({
		color: 0xd8d5ce,
		roughness: 0.72,
		metalness: 0.04,
	});
	const steelMat = new THREE.MeshStandardMaterial({
		color: 0xcbd5e1,
		roughness: 0.26,
		metalness: 0.86,
	});
	const glassMat = new THREE.MeshStandardMaterial({
		color: 0xd9f0ff,
		roughness: 0.08,
		metalness: 0.1,
		transparent: true,
		opacity: 0.32,
		envMapIntensity: 1.4,
	});

	const coping = new THREE.Mesh(new THREE.BoxGeometry(length, 0.24, 0.42), stoneMat);
	coping.position.set(midX, 0.14, zPos);
	coping.receiveShadow = true;
	coping.matrixAutoUpdate = false;
	coping.updateMatrix();
	group.add(coping);

	const seawall = new THREE.Mesh(new THREE.BoxGeometry(length, 1.1, 0.36), stoneMat);
	seawall.position.set(midX, -0.45, zPos - 0.02);
	seawall.matrixAutoUpdate = false;
	seawall.updateMatrix();
	group.add(seawall);

	const glass = new THREE.Mesh(new THREE.BoxGeometry(length - 0.2, 0.86, 0.03), glassMat);
	glass.position.set(midX, 0.69, zPos);
	glass.matrixAutoUpdate = false;
	glass.updateMatrix();
	group.add(glass);

	const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, length, 10), steelMat);
	rail.rotation.z = Math.PI / 2;
	rail.position.set(midX, 1.14, zPos);
	rail.matrixAutoUpdate = false;
	rail.updateMatrix();
	group.add(rail);

	const postCount = Math.floor(length / 2.2) + 1;
	const postGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.94, 8);
	const posts = new THREE.InstancedMesh(postGeo, steelMat, postCount);
	const dummy = new THREE.Object3D();
	for (let i = 0; i < postCount; i++) {
		dummy.position.set(startX + i * 2.2, 0.68, zPos);
		dummy.updateMatrix();
		posts.setMatrixAt(i, dummy.matrix);
	}
	posts.instanceMatrix.needsUpdate = true;
	posts.matrixAutoUpdate = false;
	posts.updateMatrix();
	group.add(posts);

	return group;
}
