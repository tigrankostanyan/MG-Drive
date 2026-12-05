import { request } from "./client";
import type { GalleryItem } from "./types";

export type GalleryPayload = {
	title: string;
	text?: string;
	/** Optional image file; when present it is uploaded as multipart. */
	image?: File | null;
};

function toFormData(body: GalleryPayload): FormData {
	const form = new FormData();
	form.append("title", body.title.trim());
	form.append("text", (body.text ?? "").trim());
	if (body.image) form.append("gallery_img", body.image);
	return form;
}

export async function fetchGalleries(): Promise<{ data: GalleryItem[] }> {
	const res = await request<{ items: GalleryItem[] }>("/gallery");
	return { data: res.items ?? [] };
}

export async function createGallery(body: GalleryPayload): Promise<{ data: GalleryItem }> {
	const res = await request<{ status: string; item: GalleryItem }>("/gallery", {
		method: "POST",
		body: toFormData(body),
	});
	return { data: res.item };
}

export async function updateGallery(
	id: number,
	body: GalleryPayload,
): Promise<{ data: GalleryItem }> {
	const res = await request<{ status: string; item: GalleryItem }>(`/gallery/${id}`, {
		method: "PATCH",
		body: toFormData(body),
	});
	return { data: res.item };
}

export async function deleteGallery(id: number) {
	return request<unknown>(`/gallery/${id}`, { method: "DELETE" });
}
