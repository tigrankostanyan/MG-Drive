import { VITE_MEDIA_BASE } from "./env";

const MEDIA_BASE = (VITE_MEDIA_BASE ?? "").replace(/\/+$/, "");

export function mediaUrl(path: string): string {
	if (!MEDIA_BASE) return path;
	return `${MEDIA_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

export type FileItem = {
	id?: number;
	name: string;
	ext: string;
	name_used?: string;
};

type ImageSize = "large" | "small";

function buildImageUrl(folder: string, file?: FileItem | null, size?: ImageSize): string | null {
	if (!file?.name || !file?.ext) return null;
	const cleanExt = file.ext.startsWith(".") ? file.ext.slice(1) : file.ext;
	const sizePart = size ? `/${size}` : "";
	const path = `/images/${folder}${sizePart}/${file.name}.${cleanExt}`;
	return MEDIA_BASE ? `${MEDIA_BASE}${path}` : path;
}

function pickImageByTag(
	files: FileItem[] | null | undefined,
	tag: string,
	fallbackToFirst = true,
): FileItem | undefined {
	return files?.find((f) => f.name_used === tag) ?? (fallbackToFirst ? files?.[0] : undefined);
}

export function getQuestionImageUrl(file?: FileItem | null, size: ImageSize = "large") {
	return buildImageUrl("questions", file, size);
}

export function getUserImageUrl(file?: FileItem | null, size: ImageSize = "large") {
	return buildImageUrl("users", file, size);
}

export function pickUserImage(files?: FileItem[] | null) {
	return pickImageByTag(files, "user_img");
}

export function getGalleryImageUrl(file?: FileItem | null, size: ImageSize = "large") {
	return buildImageUrl("gallery", file, size);
}

export function pickGalleryImage(files?: FileItem[] | null) {
	return pickImageByTag(files, "gallery_img");
}

export function getAboutImageUrl(file?: FileItem | null, size: ImageSize = "large") {
	return buildImageUrl("about", file, size);
}

export function pickAboutImage(files?: FileItem[] | null) {
	return pickImageByTag(files, "about_img");
}

export function getHeroImageUrl(file?: FileItem | null, size: ImageSize = "large") {
	return buildImageUrl("hero", file, size);
}

export function pickHeroImage(files?: FileItem[] | null) {
	return pickImageByTag(files, "hero_img", false);
}

export function getLogoImageUrl(file?: FileItem | null) {
	return buildImageUrl("logo", file);
}

export function pickLogoImage(files?: FileItem[] | null) {
	return pickImageByTag(files, "logo_img");
}
