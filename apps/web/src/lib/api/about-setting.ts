import { request } from "./client";
import type { FileData } from "./types";

export interface AboutSettingPayload {
	title?: string;
	description?: string;
	/** External image URL; used when no file is uploaded. */
	imageUrl?: string | undefined;
	/** Optional image file; when present it is uploaded as multipart. */
	image?: File | null | undefined;
}

export interface AboutSettingItem {
	id: number;
	title: string;
	description: string;
	image_url?: string | null;
	files?: FileData[];
}

export interface UpdateAboutSettingResponse {
	data: AboutSettingItem;
}

function toFormData(body: AboutSettingPayload): FormData {
	const form = new FormData();
	if (body.title !== undefined) form.append("title", body.title.trim());
	if (body.description !== undefined) form.append("description", body.description.trim());
	// A selected file wins over the URL, so only send the URL when no file is set.
	if (body.image) {
		form.append("about_img", body.image);
	} else if (body.imageUrl !== undefined) {
		form.append("image_url", body.imageUrl.trim());
	}
	return form;
}

export const getAboutSetting = async () => {
	return request<{ data: AboutSettingItem }>("/about-settings");
};

export const updateAboutSetting = async (
	body: AboutSettingPayload,
): Promise<UpdateAboutSettingResponse> => {
	return request<{ data: AboutSettingItem }>("/about-settings", {
		method: "PUT",
		body: toFormData(body),
	});
};

export const deleteAboutImage = async () => {
	return request<unknown>("/about-settings/image", { method: "DELETE" });
};
