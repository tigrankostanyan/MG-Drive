/** Minimum pixel dimensions the server enforces per upload slot. */
export const IMAGE_MIN_DIMENSIONS = {
	hero: { width: 1920, height: 1080 },
	about: { width: 1080, height: 1080 },
} as const;

export type ImageSlot = keyof typeof IMAGE_MIN_DIMENSIONS;

export type ImageDimensionCheck =
	| { ok: true; width: number; height: number }
	| { ok: false; width: number; height: number; message: string };

/** Read an image file's natural size in the browser. */
export function readImageSize(file: File): Promise<{ width: number; height: number }> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve({ width: img.naturalWidth, height: img.naturalHeight });
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error("Նկարը հնարավոր չէ կարդալ"));
		};
		img.src = url;
	});
}

/** Human-readable requirement, e.g. "1920×1080". */
export function minDimensionLabel(slot: ImageSlot): string {
	const { width, height } = IMAGE_MIN_DIMENSIONS[slot];
	return `${width}×${height}`;
}

export async function checkImageDimensions(
	file: File,
	slot: ImageSlot,
): Promise<ImageDimensionCheck> {
	const { width, height } = await readImageSize(file);
	const min = IMAGE_MIN_DIMENSIONS[slot];
	if (width >= min.width && height >= min.height) {
		return { ok: true, width, height };
	}
	return {
		ok: false,
		width,
		height,
		message: `Նկարը շատ փոքր է՝ ${width}×${height}։ Պահանջվում է առնվազն ${min.width}×${min.height}։`,
	};
}
