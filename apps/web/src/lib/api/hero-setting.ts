import { request } from "./client";

export interface HeroSettingItem {
	id: number;
	title: string;
	subtitle: string;
	primary_button_text: string;
	secondary_button_text: string;
	stat_students_value: string;
	stat_students_label: string;
	stat_success_value: string;
	stat_success_label: string;
	stat_first_try_value: string;
	stat_first_try_label: string;
	stat_questions_value: string;
	stat_questions_label: string;
	stat_experience_value: string;
	stat_experience_label: string;
	background_image?: string | null;
	files?: { id: number; name: string; ext: string; name_used?: string }[];
}

export interface HeroSettingPayload extends Partial<HeroSettingItem> {
	/** Optional background file; when present it is uploaded as multipart. */
	image?: File | null | undefined;
}

export const getHeroSetting = async () => {
	return request<{ data: HeroSettingItem }>("/hero-settings");
};

function toFormData(body: HeroSettingPayload): FormData {
	const form = new FormData();
	for (const [key, value] of Object.entries(body)) {
		if (key === "image" || key === "files" || value === undefined || value === null) continue;
		if (typeof value === "string") form.append(key, value);
	}
	// A selected file wins over the URL, so only send the URL when no file is set.
	if (body.image) form.append("hero_img", body.image);
	return form;
}

export const updateHeroSetting = async (data: HeroSettingPayload) => {
	return request<{ data: HeroSettingItem }>("/hero-settings", {
		method: "PUT",
		body: toFormData(data),
	});
};

export const deleteHeroImage = async () => {
	return request<unknown>("/hero-settings/image", { method: "DELETE" });
};
