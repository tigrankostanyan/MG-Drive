import { Info } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { useAboutSettingsForm } from "@/hooks/use-about-settings-form";
import type { AboutSettingItem } from "@/lib/api/about-setting";
import { minDimensionLabel } from "@/lib/image-rules";
import { getAboutImageUrl, pickAboutImage } from "@/lib/media";
import { AdminCard } from "./AdminCard";
import { PlainField, TextAreaField } from "./AdminFields";
import { AdminImageUploadField } from "./AdminImageUploadField";
import { SaveButton } from "./SaveButton";

const MAX_IMAGE_MB = 25;
const ABOUT_MIN_DIMENSIONS = minDimensionLabel("about");

export function AboutSettingsCard({
	aboutSetting,
	onAboutChange,
}: {
	aboutSetting: AboutSettingItem | null | undefined;
	onAboutChange: Dispatch<SetStateAction<AboutSettingItem | null>> | undefined;
}) {
	const {
		title,
		setTitle,
		description,
		setDescription,
		imageUrl,
		setImageUrl,
		image,
		setImage,
		saving,
		handleSave,
		handleDeleteImage,
	} = useAboutSettingsForm(aboutSetting, onAboutChange);

	const existingUrl = aboutSetting?.image_url?.trim() || null;
	const existingImage = getAboutImageUrl(pickAboutImage(aboutSetting?.files));

	return (
		<AdminCard
			icon={Info}
			iconClassName="bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/30"
			stripClassName="bg-gradient-to-r from-emerald-500 to-teal-500 opacity-5"
			title="«Մեր մասին» բաժին"
			description="Խմբագրեք գլխավոր էջի «Մեր մասին» բաժնի վերնագիրը, տեքստը և նկարը:"
			footer={
				<SaveButton
					saving={saving}
					label="Պահպանել «Մեր մասին» բաժինը"
					className="bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-500/25 hover:shadow-emerald-500/30"
					onClick={handleSave}
				/>
			}
		>
			<div className="space-y-4">
				<PlainField label="Վերնագիր" value={title} onChange={(e) => setTitle(e.target.value)} />
				<TextAreaField
					label="Տեքստ"
					rows={5}
					value={description}
					onChange={(e) => setDescription(e.target.value)}
				/>
				<AdminImageUploadField
					label={`Նկար (առնվազն ${ABOUT_MIN_DIMENSIONS}px, առավելագույնը ${MAX_IMAGE_MB}ՄԲ)`}
					file={image}
					onFileSelect={setImage}
					existingPreviewUrl={existingUrl ?? existingImage}
					hasExisting={Boolean(existingUrl || existingImage)}
					maxMb={MAX_IMAGE_MB}
					dimensionSlot="about"
					previewBoxClassName="size-28"
					saving={saving}
					onDeleteExisting={handleDeleteImage}
					urlValue={imageUrl}
					onUrlChange={setImageUrl}
					urlPlaceholder="https://example.com/image.jpg"
				/>
			</div>
		</AdminCard>
	);
}
