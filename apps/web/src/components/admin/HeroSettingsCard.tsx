import { TextCursorInput } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { useHeroSettingsForm } from "@/hooks/use-hero-settings-form";
import type { HeroSettingItem } from "@/lib/api/hero-setting";
import { minDimensionLabel } from "@/lib/image-rules";
import { getHeroImageUrl, pickHeroImage } from "@/lib/media";
import { AdminCard } from "./AdminCard";
import { PlainField, TextAreaField } from "./AdminFields";
import { AdminImageUploadField } from "./AdminImageUploadField";
import { SaveButton } from "./SaveButton";

const MAX_IMAGE_MB = 25;
const HERO_MIN_DIMENSIONS = minDimensionLabel("hero");

export function HeroSettingsCard({
	heroSetting,
	onHeroChange,
}: {
	heroSetting: HeroSettingItem | null | undefined;
	onHeroChange: Dispatch<SetStateAction<HeroSettingItem | null>> | undefined;
}) {
	const { heroForm, setField, image, setImage, saving, handleSave, handleDeleteImage } =
		useHeroSettingsForm(heroSetting, onHeroChange);

	const existingUrl = heroSetting?.background_image?.trim() || null;
	const existingImage = getHeroImageUrl(pickHeroImage(heroSetting?.files));

	return (
		<AdminCard
			icon={TextCursorInput}
			iconClassName="bg-[image:var(--gradient-accent)] shadow-lg shadow-accent/30"
			stripClassName="bg-[image:var(--gradient-accent)] opacity-10"
			title="Գլխավոր Էջ"
			description="Այս բաժնում կարող եք փոփոխել գլխավոր էջի (Hero Section) վերնագիրը, ենթավերնագիրը, կոճակները և ֆոնային նկարը:"
			footer={
				<SaveButton
					saving={saving}
					label="Պահպանել Գլխավոր Էջը"
					className="bg-[image:var(--gradient-accent)] shadow-accent/25 hover:shadow-accent/30"
					onClick={handleSave}
				/>
			}
		>
			<div className="space-y-6">
				<h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-3">
					Հիմնական տեքստեր
				</h3>
				<PlainField
					label="Գլխավոր վերնագիր"
					value={heroForm.title ?? ""}
					onChange={(e) => setField("title", e.target.value)}
				/>
				<TextAreaField
					label="Ենթավերնագիր"
					rows={3}
					value={heroForm.subtitle ?? ""}
					onChange={(e) => setField("subtitle", e.target.value)}
				/>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<PlainField
						label="Կոճակ 1 (Գլխավոր)"
						value={heroForm.primary_button_text ?? ""}
						onChange={(e) => setField("primary_button_text", e.target.value)}
					/>
					<PlainField
						label="Կոճակ 2 (Երկրորդական)"
						value={heroForm.secondary_button_text ?? ""}
						onChange={(e) => setField("secondary_button_text", e.target.value)}
					/>
				</div>

				<div className="pt-4">
					<h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-3">
						Ֆոնային նկար
					</h3>
					<div className="mt-6">
						<AdminImageUploadField
							label={`Նկար (առնվազն ${HERO_MIN_DIMENSIONS}px, առավելագույնը ${MAX_IMAGE_MB}ՄԲ)`}
							file={image}
							onFileSelect={setImage}
							existingPreviewUrl={existingUrl ?? existingImage}
							hasExisting={Boolean(existingUrl || existingImage)}
							maxMb={MAX_IMAGE_MB}
							dimensionSlot="hero"
							previewBoxClassName="h-20 w-32"
							saving={saving}
							onDeleteExisting={handleDeleteImage}
							urlValue={heroForm.background_image ?? ""}
							onUrlChange={(value) => setField("background_image", value)}
							urlPlaceholder="https://example.com/bg.jpg"
						/>
					</div>
				</div>
			</div>
		</AdminCard>
	);
}
