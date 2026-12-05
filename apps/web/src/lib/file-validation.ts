const BYTES_PER_MB = 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/gif",
]);

export type FileValidationResult = { ok: true } | { ok: false; error: string };

export function validateImageFile(file: File, maxMb = 25): FileValidationResult {
	if (file.size <= 0) {
		return { ok: false, error: "Ընտրված ֆայլը դատարկ է" };
	}
	if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
		return {
			ok: false,
			error: "Թույլատրվում են միայն JPEG, PNG, WebP և GIF նկարներ",
		};
	}
	if (file.size > maxMb * BYTES_PER_MB) {
		return { ok: false, error: `Նկարը շատ մեծ է։ Առավելագույնը՝ ${maxMb}ՄԲ։` };
	}
	return { ok: true };
}

export function validateSqlDumpFile(file: File, maxMb = 10): FileValidationResult {
	if (file.size <= 0) {
		return { ok: false, error: "Ընտրված SQL ֆայլը դատարկ է" };
	}
	if (!/\.sql$/i.test(file.name)) {
		return { ok: false, error: "Թույլատրվում են միայն .sql ֆայլեր" };
	}
	if (file.size > maxMb * BYTES_PER_MB) {
		return { ok: false, error: `Ֆայլի չափը գերազանցում է ${maxMb}ՄԲ սահմանաչափը` };
	}
	return { ok: true };
}
