export type Vec3Tuple = [number, number, number];

export interface StepConfig {
	num: string;
	id: "register" | "theory" | "practice" | "exam";
	title: string;
	shortLabel: string;
	description: string;
	scrollAnchor: number;
	window: [number, number];
	labelAnchor: Vec3Tuple;
}

export interface CameraWaypoint {
	t: number;
	position: Vec3Tuple;
	lookAt: Vec3Tuple;
	bankRad: number;
}

// Strict Y-elevation layers to prevent Z-fighting.
export const WORLD_Y = {
	studioFloor: 0.0,
	padSlabTop: 0.4,
	padSurface: 0.42,
	bayAsphalt: 0.426,
	roadSurface: 0.43,
	roadMarking: 0.432,
	carOnPad: 0.438,
	woodDeckTop: 0.5,
	islandTop: 0.5,
} as const;

// Tweak Armenian step labels, descriptions, scroll anchors, and 3D pin anchors here.
export const STEPS_CONTENT: StepConfig[] = [
	{
		num: "01",
		id: "register",
		title: "Գրանցվեք",
		shortLabel: "01. Գրանցվեք",
		description: "Լրացրեք գրանցման ձևը կամ մուտք գործեք Google-ով ընդամենը մեկ րոպեում։",
		scrollAnchor: 0.24,
		window: [0.14, 0.34],
		labelAnchor: [7.4, 4.05, 4.9],
	},
	{
		num: "02",
		id: "theory",
		title: "Սովորեք տեսությունը",
		shortLabel: "02. Սովորեք տեսությունը",
		description: "Անցեք խմբերի հարցերը, ճանապարհային նշանները և դիտեք մանրամասն բացատրությունները։",
		scrollAnchor: 0.48,
		window: [0.38, 0.58],
		labelAnchor: [8.25, 3.55, -7.15],
	},
	{
		num: "03",
		id: "practice",
		title: "Գործնական դասեր",
		shortLabel: "03. Գործնական դասեր",
		description:
			"Ընտրեք հարմար ժամ և սովորեք վարել փորձառու հրահանգչի հետ ավտոդրոմում ու քաղաքում։",
		scrollAnchor: 0.72,
		window: [0.62, 0.82],
		labelAnchor: [-5.2, 2.65, 2.4],
	},
	{
		num: "04",
		id: "exam",
		title: "Հանձնեք քննությունը",
		shortLabel: "04. Հանձնեք քննությունը",
		description: "Ամրապնդեք գիտելիքները իրական քննական թեստերով և վստահ ստացեք վկայականը։",
		scrollAnchor: 0.95,
		window: [0.85, 1.0],
		labelAnchor: [-9.0, 3.85, -9.95],
	},
];

export const STATION_CENTERS = {
	register: [8.5, WORLD_Y.padSurface, 6.0] as Vec3Tuple,
	theory: [9.0, WORLD_Y.padSurface, -5.5] as Vec3Tuple,
	practice: [-5.2, WORLD_Y.padSurface, 2.2] as Vec3Tuple,
	exam: [-9.0, WORLD_Y.padSurface, -8.0] as Vec3Tuple,
};

// Time-keyframed camera waypoints with dwell plateaus.
export const CAMERA_WAYPOINTS: CameraWaypoint[] = [
	{
		t: 0.0,
		position: [0.5, 17.8, 23.4],
		lookAt: [0.4, 1.3, -1.7],
		bankRad: 0,
	},
	{
		t: 0.06,
		position: [0.7, 17.4, 22.8],
		lookAt: [0.4, 1.3, -1.7],
		bankRad: 0,
	},
	{
		t: 0.19,
		position: [7.15, 2.55, 12.1],
		lookAt: [7.15, 1.85, 4.9],
		bankRad: 0,
	},
	{
		t: 0.29,
		position: [7.25, 2.55, 11.9],
		lookAt: [7.25, 1.85, 4.9],
		bankRad: 0,
	},
	{
		t: 0.36,
		position: [10.5, 7.2, 6.2],
		lookAt: [8.25, 1.6, -3.5],
		bankRad: 0,
	},
	{
		t: 0.43,
		position: [8.25, 2.75, 0.55],
		lookAt: [8.25, 1.5, -6.6],
		bankRad: 0,
	},
	{
		t: 0.53,
		position: [8.25, 2.75, 0.35],
		lookAt: [8.25, 1.5, -6.6],
		bankRad: 0,
	},
	{
		t: 0.6,
		position: [1.5, 8.8, 10.5],
		lookAt: [-2.5, 1.2, 1.5],
		bankRad: 0,
	},
	{
		t: 0.67,
		position: [-5.2, 5.15, 11.4],
		lookAt: [-5.2, 1.15, 1.4],
		bankRad: 0,
	},
	{
		t: 0.77,
		position: [-5.2, 5.05, 11.1],
		lookAt: [-5.2, 1.15, 1.4],
		bankRad: 0,
	},
	{
		t: 0.84,
		position: [-7.2, 7.2, 3.2],
		lookAt: [-8.8, 1.6, -7.2],
		bankRad: 0,
	},
	{
		t: 0.9,
		position: [-9.0, 2.55, -2.05],
		lookAt: [-9.0, 1.75, -9.5],
		bankRad: 0,
	},
	{
		t: 1.0,
		position: [-9.0, 2.55, -2.25],
		lookAt: [-9.0, 1.75, -9.5],
		bankRad: 0,
	},
];

// Tweak animation and scroll damping speeds here.
export const MOTION_CONFIG = {
	scrollDamping: 6.5,
	parallaxAmount: 0.45,
	carCruiseSpeed: 0.085,
	flagWaveSpeed: 4.4,
	trafficCycleSpeed: 0.42,
} as const;

export function stationFocusProgress(scrollP: number, start: number, end: number): number {
	if (scrollP <= start) return 0;
	if (scrollP >= end) return 1;
	return (scrollP - start) / Math.max(0.001, end - start);
}

export function resolveActiveStep(scrollP: number): number {
	if (scrollP < 0.13) return -1;
	if (scrollP < 0.365) return 0;
	if (scrollP < 0.605) return 1;
	if (scrollP < 0.845) return 2;
	return 3;
}
