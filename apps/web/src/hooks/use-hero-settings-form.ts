import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminHeroSettingSchema } from "@/lib/admin-validation";
import type { HeroSettingItem } from "@/lib/api/hero-setting";
import { deleteHeroImage, updateHeroSetting } from "@/lib/api/hero-setting";
import { serverErrorText } from "@/lib/api-errors";

export function useHeroSettingsForm(
	heroSetting: HeroSettingItem | null | undefined,
	onHeroChange: Dispatch<SetStateAction<HeroSettingItem | null>> | undefined,
) {
	const [heroForm, setHeroForm] = useState<Partial<HeroSettingItem>>({
		title: heroSetting?.title || "",
		subtitle: heroSetting?.subtitle || "",
		primary_button_text: heroSetting?.primary_button_text || "",
		secondary_button_text: heroSetting?.secondary_button_text || "",
		background_image: heroSetting?.background_image ?? "",
	});
	const [image, setImage] = useState<File | null>(null);
	const [saving, setSaving] = useState(false);
	const { confirm } = useConfirm();

	const setField = (key: string, value: string) => setHeroForm((f) => ({ ...f, [key]: value }));

	const resetImage = () => setImage(null);

	const handleSave = async () => {
		if (saving) return;
		const parsed = adminHeroSettingSchema.safeParse({
			title: heroForm.title ?? "",
			subtitle: heroForm.subtitle ?? "",
			primary_button_text: heroForm.primary_button_text ?? "",
			secondary_button_text: heroForm.secondary_button_text ?? "",
			background_image: image ? "" : (heroForm.background_image ?? ""),
		});
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Սխալ տվյալներ");
			return;
		}
		setSaving(true);
		try {
			const res = await updateHeroSetting({
				...parsed.data,
				background_image:
					(image ? heroForm.background_image : parsed.data.background_image) ?? null,
				image,
			});
			toast.success("Գլխավոր էջի տվյալները պահպանվեցին");
			setImage(null);
			onHeroChange?.(res.data);
		} catch (err) {
			toast.error(serverErrorText(err, "Պահպանման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	const handleDeleteImage = async () => {
		if (saving) return;
		const isConfirmed = await confirm({
			title: "Ջնջե՞լ ֆոնային նկարը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել գլխավոր էջի ֆոնային նկարը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteHeroImage();
			toast.success("Ֆոնային նկարը ջնջվեց");
			setField("background_image", "");
			onHeroChange?.((prev) => (prev ? { ...prev, background_image: null, files: [] } : prev));
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	return {
		heroForm,
		setHeroForm,
		setField,
		image,
		setImage,
		resetImage,
		saving,
		handleSave,
		handleDeleteImage,
	};
}
