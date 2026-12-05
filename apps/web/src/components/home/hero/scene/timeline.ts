import type { SceneTimelineState } from "./types";

export const MAX_TIMELINE_PROGRESS = 1.65;

export function clamp01(v: number): number {
	return Math.max(0, Math.min(1, v));
}

export function clampProgress(v: number): number {
	return Math.max(0, Math.min(MAX_TIMELINE_PROGRESS, v));
}

export function smoothstep(a: number, b: number, x: number): number {
	const t = clamp01((x - a) / (b - a));
	return t * t * (3 - 2 * t);
}

export function smootherstep(a: number, b: number, x: number): number {
	const t = clamp01((x - a) / (b - a));
	return t * t * t * (t * (t * 6 - 15) + 10);
}

export function easeInOutCubic(t: number): number {
	const c = clamp01(t);
	return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
}

function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t;
}

interface CamKey {
	at: number;
	theta: number;
	phi: number;
	radius: number;
	panX: number;
	panY: number;
	targetX: number;
	targetY: number;
	targetZ: number;
	fov: number;
}

const CAM_KEYS: CamKey[] = [
	{
		at: 0.0,
		theta: 0.58,
		phi: 0.24,
		radius: 10.6,
		panX: 0.16,
		panY: -0.01,
		targetX: 0.2,
		targetY: 0.78,
		targetZ: 0.1,
		fov: 28,
	},
	{
		at: 0.28,
		theta: 0.18,
		phi: 0.15,
		radius: 6.2,
		panX: 0.0,
		panY: 0.01,
		targetX: 0.0,
		targetY: 0.76,
		targetZ: 0.15,
		fov: 28,
	},
	{
		at: 0.54,
		theta: -1.52,
		phi: 0.15,
		radius: 6.3,
		panX: 0.0,
		panY: 0.01,
		targetX: 0.0,
		targetY: 0.74,
		targetZ: 0.0,
		fov: 28,
	},
	{
		at: 0.8,
		theta: -Math.PI,
		phi: 0.16,
		radius: 6.35,
		panX: 0.0,
		panY: 0.015,
		targetX: 0.0,
		targetY: 0.76,
		targetZ: 0.3,
		fov: 29,
	},
	{
		at: 1.0,
		theta: -Math.PI,
		phi: 0.21,
		radius: 9.2,
		panX: 0.0,
		panY: 0.0,
		targetX: 0.0,
		targetY: 0.85,
		targetZ: 0.5,
		fov: 32,
	},
	{
		at: 1.45,
		theta: -Math.PI,
		phi: 0.27,
		radius: 13.8,
		panX: 0.0,
		panY: -0.02,
		targetX: 0.0,
		targetY: 1.05,
		targetZ: 0.8,
		fov: 35,
	},
];

export function evaluateSceneTimeline(p: number, out?: SceneTimelineState): SceneTimelineState {
	const c = clampProgress(p);
	const state = out ?? ({} as SceneTimelineState);
	const last = CAM_KEYS[CAM_KEYS.length - 1] as CamKey;

	let found = false;
	for (let i = 0; i < CAM_KEYS.length - 1; i++) {
		const a = CAM_KEYS[i];
		const b = CAM_KEYS[i + 1];
		if (!a || !b || c > b.at) continue;
		const t = smootherstep(a.at, b.at, c);
		state.theta = lerp(a.theta, b.theta, t);
		state.phi = lerp(a.phi, b.phi, t);
		state.radius = lerp(a.radius, b.radius, t);
		state.panX = lerp(a.panX, b.panX, t);
		state.panY = lerp(a.panY, b.panY, t);
		state.targetX = lerp(a.targetX, b.targetX, t);
		state.targetY = lerp(a.targetY, b.targetY, t);
		state.targetZ = lerp(a.targetZ, b.targetZ, t);
		state.fov = lerp(a.fov, b.fov, t);
		found = true;
		break;
	}
	if (!found) {
		state.theta = last.theta;
		state.phi = last.phi;
		state.radius = last.radius;
		state.panX = last.panX;
		state.panY = last.panY;
		state.targetX = last.targetX;
		state.targetY = last.targetY;
		state.targetZ = last.targetZ;
		state.fov = last.fov;
	}

	const lightsIntensity = lerp(0.32, 1.0, smoothstep(0.58, 0.8, c));
	const driveDelta = Math.max(0, c - 0.8);
	// Car accelerates out of view starting at p = 0.8.
	const driveZ = Math.min(80.0, (driveDelta / 0.2) ** 1.65 * 7.5);
	const accelPulse = Math.sin(clamp01(driveDelta / 0.18) * Math.PI);
	const drivePitch = -accelPulse * 0.018;
	const copyOpacity = 1 - smoothstep(0.04, 0.25, c);
	const exitProgress = smootherstep(0.8, 1.05, c);

	state.lightsIntensity = lightsIntensity;
	state.driveZ = driveZ;
	state.drivePitch = drivePitch;
	state.copyOpacity = copyOpacity;
	state.exitProgress = exitProgress;
	return state;
}
