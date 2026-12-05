import * as THREE from "three";

export interface SedanLiveryUniforms {
	carInvMatrixUniform: { value: THREE.Matrix4 };
	liveryEnabledUniform: { value: number };
	hoodTex: THREE.CanvasTexture;
	sideTex: THREE.CanvasTexture;
	roofTex: THREE.CanvasTexture;
}

export function attachSedanLiveryShader(
	mat: THREE.MeshPhysicalMaterial,
	{ carInvMatrixUniform, liveryEnabledUniform, hoodTex, sideTex, roofTex }: SedanLiveryUniforms,
	cacheKey?: string,
): void {
	if (cacheKey) {
		mat.customProgramCacheKey = () => cacheKey;
	}
	mat.onBeforeCompile = (shader) => {
		shader.uniforms["uCarInvMatrix"] = carInvMatrixUniform;
		shader.uniforms["uLiveryEnabled"] = liveryEnabledUniform;
		shader.uniforms["uHoodTex"] = { value: hoodTex };
		shader.uniforms["uSideTex"] = { value: sideTex };
		shader.uniforms["uRoofTex"] = { value: roofTex };

		shader.vertexShader = shader.vertexShader
			.replace(
				"#include <common>",
				`#include <common>
				uniform mat4 uCarInvMatrix;
				varying vec3 vCarPos;
				varying vec3 vCarNormal;`,
			)
			.replace(
				"#include <begin_vertex>",
				`#include <begin_vertex>
				vec4 _mgWp = modelMatrix * vec4(transformed, 1.0);
				vCarPos = (uCarInvMatrix * _mgWp).xyz;
				vCarNormal = normalize((uCarInvMatrix * vec4(mat3(modelMatrix) * objectNormal, 0.0)).xyz);`,
			);

		shader.fragmentShader = shader.fragmentShader
			.replace(
				"#include <common>",
				`#include <common>
				uniform float uLiveryEnabled;
				uniform sampler2D uHoodTex;
				uniform sampler2D uSideTex;
				uniform sampler2D uRoofTex;
				varying vec3 vCarPos;
				varying vec3 vCarNormal;`,
			)
			.replace(
				"#include <color_fragment>",
				`#include <color_fragment>
				if (uLiveryEnabled > 0.5) {
					float diag = vCarPos.z + vCarPos.y * 0.95 + sin(vCarPos.y * 2.4) * 0.06;
					vec3 pearlWhite = vec3(0.92, 0.955, 1.0);
					vec3 skyRibbon = vec3(0.055, 0.39, 0.98);
					vec3 royalBlue = mix(
						vec3(0.008, 0.085, 0.56),
						vec3(0.022, 0.21, 0.84),
						clamp((vCarPos.y - 0.25) / 1.05, 0.0, 1.0)
					);

					float toSky = 1.0 - smoothstep(0.18, 0.24, diag);
					float toRoyal = 1.0 - smoothstep(-0.08, -0.02, diag);
					vec3 bodyCol = mix(pearlWhite, skyRibbon, toSky);
					bodyCol = mix(bodyCol, royalBlue, toRoyal);

					vec2 hUv = clamp(vec2((vCarPos.x + 0.50) / 1.00, (2.16 - vCarPos.z) / 1.04), 0.0, 1.0);
					vec4 hSample = texture2D(uHoodTex, hUv);
					float hoodMask = step(0.52, vCarNormal.y)
						* step(0.60, vCarPos.y)
						* step(1.12, vCarPos.z)
						* step(vCarPos.z, 2.16)
						* step(abs(vCarPos.x), 0.50);
					bodyCol = mix(bodyCol, hSample.rgb, hSample.a * hoodMask);

					float uSide = vCarNormal.x > 0.0 ? (0.96 - vCarPos.z) / 1.58 : (vCarPos.z + 0.62) / 1.58;
					float vSide = (vCarPos.y - 0.44) / 0.40;
					vec4 sSample = texture2D(uSideTex, clamp(vec2(uSide, vSide), 0.0, 1.0));
					float sideMask = step(0.62, abs(vCarNormal.x))
						* step(0.44, vCarPos.y)
						* step(vCarPos.y, 0.84)
						* step(-0.62, vCarPos.z)
						* step(vCarPos.z, 0.96);
					vec3 logoCol = mix(sSample.rgb, vec3(0.97, 0.99, 1.0), toRoyal * 0.92);
					bodyCol = mix(bodyCol, logoCol, sSample.a * sideMask);

					vec2 rUv = clamp(vec2((vCarPos.x + 0.48) / 0.96, (0.28 - vCarPos.z) / 1.06), 0.0, 1.0);
					vec4 rSample = texture2D(uRoofTex, rUv);
					float roofMask = step(0.72, vCarNormal.y)
						* step(1.28, vCarPos.y)
						* step(-0.78, vCarPos.z)
						* step(vCarPos.z, 0.28)
						* step(abs(vCarPos.x), 0.48);
					bodyCol = mix(bodyCol, rSample.rgb, rSample.a * roofMask);

					diffuseColor.rgb = bodyCol;
				}`,
			);
	};
}

export interface SedanTrimMaterials {
	sharedGlass: THREE.MeshPhysicalMaterial;
	sharedLensGlass: THREE.MeshPhysicalMaterial;
	headlightGlow: THREE.MeshStandardMaterial;
	taillightGlow: THREE.MeshStandardMaterial;
	chromeMat: THREE.MeshStandardMaterial;
	darkAlloyMat: THREE.MeshStandardMaterial;
}

export function createSharedSedanTrimMaterials(
	opts: { headlightEmissive?: number; taillightEmissive?: number; glassEnv?: number } = {},
): SedanTrimMaterials {
	const glassEnv = opts.glassEnv ?? 1.6;
	return {
		sharedGlass: new THREE.MeshPhysicalMaterial({
			color: 0x101929,
			metalness: 0.14,
			roughness: 0.04,
			clearcoat: 1.0,
			clearcoatRoughness: 0.02,
			transparent: true,
			opacity: 0.86,
			envMapIntensity: glassEnv,
		}),
		sharedLensGlass: new THREE.MeshPhysicalMaterial({
			color: 0xe8f1fc,
			metalness: 0.05,
			roughness: 0.06,
			clearcoat: 1.0,
			transparent: true,
			opacity: 0.36,
			envMapIntensity: glassEnv - 0.1,
			depthWrite: false,
		}),
		headlightGlow: new THREE.MeshStandardMaterial({
			color: 0xf4f9ff,
			emissive: new THREE.Color(0xdbeeff),
			emissiveIntensity: opts.headlightEmissive ?? 0.4,
			metalness: 0.75,
			roughness: 0.16,
			envMapIntensity: 1.2,
		}),
		taillightGlow: new THREE.MeshStandardMaterial({
			color: 0xa8101c,
			emissive: new THREE.Color(0xff222d),
			emissiveIntensity: opts.taillightEmissive ?? 0.35,
			metalness: 0.18,
			roughness: 0.18,
			envMapIntensity: 1.15,
		}),
		chromeMat: new THREE.MeshStandardMaterial({
			color: 0xe2e8f0,
			metalness: 0.95,
			roughness: 0.1,
			envMapIntensity: 1.4,
		}),
		darkAlloyMat: new THREE.MeshStandardMaterial({
			color: 0x262d3a,
			metalness: 0.88,
			roughness: 0.24,
			envMapIntensity: 1.2,
		}),
	};
}

export function tuneStandardSedanMaterial(
	m: THREE.MeshStandardMaterial,
	matName: string,
	meshName: string,
): "tire" | "other" {
	if (matName === "tire" || meshName.includes("tire")) {
		m.roughness = 0.88;
		m.metalness = 0.04;
		m.envMapIntensity = 0.65;
		return "tire";
	}
	if (matName === "breaks" || meshName.includes("brake_disc")) {
		m.roughness = 0.34;
		m.metalness = 0.85;
		m.envMapIntensity = 1.12;
	} else if (meshName.includes("black_plastic") || meshName.includes("chassis")) {
		m.roughness = 0.62;
		m.metalness = 0.08;
		m.envMapIntensity = 0.75;
	} else if (meshName.includes("metal")) {
		m.roughness = Math.min(m.roughness, 0.25);
		m.metalness = Math.max(m.metalness, 0.85);
		m.envMapIntensity = 1.22;
	} else {
		m.envMapIntensity = 0.95;
	}
	return "other";
}
