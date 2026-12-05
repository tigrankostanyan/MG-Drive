import { request } from "./client";
import type { FileData } from "./types";

export interface SiteSettingPayload {
	/** External logo URL; used when no file is uploaded. */
	logoUrl?: string | undefined;
	/** Optional logo file; when present it is uploaded as multipart. */
	logo?: File | null | undefined;
}

export interface SiteSettingItem {
	id: number;
	logo_url?: string | null;
	files?: FileData[];
}

export interface UpdateSiteSettingResponse {
	data: SiteSettingItem;
}

function toFormData(body: SiteSettingPayload): FormData {
	const form = new FormData();
	// A selected file wins over the URL, so only send the URL when no file is set.
	if (body.logo) {
		form.append("logo_img", body.logo);
	} else if (body.logoUrl !== undefined) {
		form.append("logo_url", body.logoUrl.trim());
	}
	return form;
}

export const getSiteSetting = async () => {
	return request<{ data: SiteSettingItem }>("/site-settings");
};

export const updateSiteSetting = async (
	body: SiteSettingPayload,
): Promise<UpdateSiteSettingResponse> => {
	return request<{ data: SiteSettingItem }>("/site-settings", {
		method: "PUT",
		body: toFormData(body),
	});
};

export const deleteSiteLogo = async () => {
	return request<unknown>("/site-settings/logo", { method: "DELETE" });
};
