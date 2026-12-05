import type * as THREE from "three";

export type PaintVariant = "pearl" | "blue" | "silver" | "obsidian";

export interface SceneTimelineState {
	theta: number;
	phi: number;
	radius: number;
	panX: number;
	panY: number;
	targetX: number;
	targetY: number;
	targetZ: number;
	fov: number;
	lightsIntensity: number;
	driveZ: number;
	drivePitch: number;
	copyOpacity: number;
	exitProgress: number;
}

export interface CarModelHandles {
	pivotGroup: THREE.Group;
	carGroup: THREE.Group;
	shadowMat: THREE.MeshBasicMaterial;
	paintMats: THREE.MeshPhysicalMaterial[];
	carInvMatrixUniform: { value: THREE.Matrix4 };
	headlightMats: THREE.MeshStandardMaterial[];
	taillightMats: THREE.MeshStandardMaterial[];
	wheelAxles: THREE.Group[];
	wheelRadius: number;
	dispose: () => void;
}
