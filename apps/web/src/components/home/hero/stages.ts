import type { PaintVariant } from "./scene/types";

export const PAINT_VARIANTS: { id: PaintVariant; label: string; swatch: string }[] = [
	{ id: "pearl", label: "Մարգարտյա սպիտակ", swatch: "bg-white border-slate-300" },
	{ id: "blue", label: "MG կապույտ", swatch: "bg-blue-600 border-blue-400" },
	{ id: "silver", label: "Արծաթագույն մետալիկ", swatch: "bg-slate-300 border-slate-400" },
	{ id: "obsidian", label: "Սև գրաֆիտ", swatch: "bg-slate-900 border-slate-600" },
];
