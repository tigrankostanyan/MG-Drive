import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminAboutSettingSchema } from "@/lib/admin-validation";
import {
	type AboutSettingItem,
	deleteAboutImage,
	updateAboutSetting,
} from "@/lib/api/about-setting";
import { serverErrorText } from "@/lib/api-errors";

/** Owns the "About" section admin form state and its save/delete requests. */
export function useAboutSettingsForm(
	aboutSetting: AboutSettingItem | null | undefined,
	onAboutChange: Dispatch<SetStateAction<AboutSettingItem | null>> | undefined,
) {
	const [title, setTitle] = useState(aboutSetting?.title ?? "");
	const [description, setDescription] = useState(aboutSetting?.description ?? "");
	const [imageUrl, setImageUrl] = useState(aboutSetting?.image_url ?? "");
	const [image, setImage] = useState<File | null>(null);
	const [saving, setSaving] = useState(false);
	const { confirm } = useConfirm();

	const resetImage = () => setImage(null);

	const handleSave = async () => {
		if (saving) return;
		const parsed = adminAboutSettingSchema.safeParse({
			title,
			description,
			imageUrl: image ? "" : imageUrl,
		});
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Սխալ տվյալներ");
			return;
		}
		setSaving(true);
		try {
			const res = await updateAboutSetting({
				title: parsed.data.title,
				description: parsed.data.description,
				imageUrl: image ? undefined : parsed.data.imageUrl,
				image,
			});
			toast.success("«Մեր մասին» բաժնի տվյալները պահպանվեցին");
			setImage(null);
			onAboutChange?.(res.data);
		} catch (err) {
			toast.error(serverErrorText(err, "Պահպանման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	const handleDeleteImage = async () => {
		if (saving) return;
		const isConfirmed = await confirm({
			title: "Ջնջե՞լ նկարը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել «Մեր մասին» բաժնի նկարը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteAboutImage();
			toast.success("Նկարը ջնջվեց");
			setImageUrl("");
			onAboutChange?.((prev) => (prev ? { ...prev, image_url: null, files: [] } : prev));
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	return {
		title,
		setTitle,
		description,
		setDescription,
		imageUrl,
		setImageUrl,
		image,
		setImage,
		resetImage,
		saving,
		handleSave,
		handleDeleteImage,
	};
}
