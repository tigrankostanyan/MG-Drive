import * as THREE from "three";

export const CAMERA_FOV = 42;
export const CARD_W = 3.9;
export const CARD_H = 2.45;
export const CARD_GAP = 0.08;
export const CARD_STEP = CARD_W + CARD_GAP;
export const SEGS_X = 20;
export const SEGS_Y = 2;
export const LUT_SAMPLES = 480;
export const MIN_RIBBON_SLOTS = 12;

export interface SplineSample {
	pos: THREE.Vector3;
	up: THREE.Vector3;
	normal: THREE.Vector3;
}

export interface SplineLut {
	totalLength: number;
	samples: SplineSample[];
	startTangent: THREE.Vector3;
	endTangent: THREE.Vector3;
}

const RIBBON_POINTS = [
	new THREE.Vector3(-8.5, -8.5, -9.5),
	new THREE.Vector3(-5.2, -3.6, -8.0),
	new THREE.Vector3(-0.6, -1.6, -7.2),
	new THREE.Vector3(4.6, -1.1, -6.2),
	new THREE.Vector3(8.8, -0.7, -2.0),
	new THREE.Vector3(8.4, -0.3, 2.8),
	new THREE.Vector3(4.2, -0.35, 4.1),
	new THREE.Vector3(0.0, -0.5, 4.4),
	new THREE.Vector3(-4.2, -0.35, 4.1),
	new THREE.Vector3(-8.4, -0.05, 2.2),
	new THREE.Vector3(-8.8, 0.55, -2.8),
	new THREE.Vector3(-4.2, 1.45, -6.4),
	new THREE.Vector3(2.2, 2.95, -7.2),
	new THREE.Vector3(9.5, 5.05, -8.0),
	new THREE.Vector3(16.5, 7.2, -8.8),
];

export const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform vec2 uImageRes;
  uniform vec2 uPlaneRes;
  uniform float uCornerRadius;
  uniform float uOpacity;
  uniform float uIsDark;

  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 faceUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);

    vec2 ratio = vec2(
      min((uPlaneRes.x / uPlaneRes.y) / (uImageRes.x / uImageRes.y), 1.0),
      min((uPlaneRes.y / uPlaneRes.x) / (uImageRes.y / uImageRes.x), 1.0)
    );
    vec2 coverUv = vec2(
      faceUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      faceUv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );

    vec2 p = (faceUv - 0.5) * uPlaneRes;
    float dist = sdRoundedBox(p, uPlaneRes * 0.5, uCornerRadius);
    float aa = fwidth(dist) * 1.25 + 0.002;
    float alpha = (1.0 - smoothstep(-aa, aa, dist)) * uOpacity;
    if (alpha < 0.1) discard;

    vec3 fallback = mix(vec3(0.89), vec3(0.10), uIsDark);
    vec3 color = uHasTexture > 0.5 ? texture2D(uTexture, coverUv).rgb : fallback;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export function clamp01(x: number): number {
	return Math.min(1, Math.max(0, x));
}

export function buildSplineLut(): SplineLut {
	const curve = new THREE.CatmullRomCurve3(RIBBON_POINTS, false, "centripetal", 0.5);
	const totalLength = curve.getLength();
	const worldUp = new THREE.Vector3(0, 1, 0);
	const samples: SplineSample[] = [];
	let startTangent = new THREE.Vector3(1, 0, 0);
	let endTangent = new THREE.Vector3(1, 0, 0);

	for (let i = 0; i <= LUT_SAMPLES; i += 1) {
		const u = i / LUT_SAMPLES;
		const pos = curve.getPointAt(u);
		const tangent = curve.getTangentAt(u).normalize();
		const up = worldUp.clone().addScaledVector(tangent, -worldUp.dot(tangent)).normalize();
		const normal = new THREE.Vector3().crossVectors(tangent.clone().negate(), up).normalize();

		samples.push({ pos, up, normal });
		if (i === 0) startTangent = tangent.clone();
		if (i === LUT_SAMPLES) endTangent = tangent.clone();
	}

	return { totalLength, samples, startTangent, endTangent };
}

export function sampleSpline(
	lut: SplineLut,
	dist: number,
	outPos: THREE.Vector3,
	outUp: THREE.Vector3,
	outNormal: THREE.Vector3,
): void {
	const { totalLength, samples, startTangent, endTangent } = lut;
	const first = samples[0];
	const last = samples[samples.length - 1];
	if (!first || !last) return;

	if (dist <= 0) {
		outPos.copy(first.pos).addScaledVector(startTangent, dist);
		outUp.copy(first.up);
		outNormal.copy(first.normal);
		return;
	}

	if (dist >= totalLength) {
		outPos.copy(last.pos).addScaledVector(endTangent, dist - totalLength);
		outUp.copy(last.up);
		outNormal.copy(last.normal);
		return;
	}

	const fIdx = (dist / totalLength) * LUT_SAMPLES;
	const i0 = Math.min(LUT_SAMPLES - 1, Math.floor(fIdx));
	const i1 = i0 + 1;
	const frac = fIdx - i0;
	const s0 = samples[i0];
	const s1 = samples[i1];
	if (!s0 || !s1) return;

	outPos.lerpVectors(s0.pos, s1.pos, frac);
	outUp.lerpVectors(s0.up, s1.up, frac).normalize();
	outNormal.lerpVectors(s0.normal, s1.normal, frac).normalize();
}
