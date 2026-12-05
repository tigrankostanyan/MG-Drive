import { Sparkles } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { useSiteSettingsForm } from "@/hooks/use-site-settings-form";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import { getLogoImageUrl, pickLogoImage } from "@/lib/media";
import { AdminCard } from "./AdminCard";
import { AdminImageUploadField } from "./AdminImageUploadField";
import { SaveButton } from "./SaveButton";

const MAX_IMAGE_MB = 25;

export function SiteSettingsCard({
	siteSetting,
	onSiteChange,
}: {
	siteSetting: SiteSettingItem | null | undefined;
	onSiteChange: Dispatch<SetStateAction<SiteSettingItem | null>> | undefined;
}) {
	const { logoUrl, setLogoUrl, logo, setLogo, saving, handleSave, handleDeleteLogo } =
		useSiteSettingsForm(siteSetting, onSiteChange);

	const existingUrl = siteSetting?.logo_url?.trim() || null;
	const existingImage = getLogoImageUrl(pickLogoImage(siteSetting?.files));

	return (
		<AdminCard
			icon={Sparkles}
			iconClassName="bg-gradient-to-br from-fuchsia-400 to-purple-600 shadow-lg shadow-fuchsia-500/30"
			stripClassName="bg-gradient-to-r from-fuchsia-500 to-purple-500 opacity-5"
			title="Կայքի լոգո"
			description="Փոխեք կայքի լոգոն, որը ցուցադրվում է գլխավոր էջի վերին հատվածում և ստորագրությունում:"
			footer={
				<SaveButton
					saving={saving}
					label="Պահպանել լոգոն"
					className="bg-gradient-to-r from-fuchsia-500 to-purple-500 shadow-fuchsia-500/25 hover:shadow-fuchsia-500/30"
					onClick={handleSave}
				/>
			}
		>
			<div className="space-y-4">
				<AdminImageUploadField
					label={`Լոգո (առավելագույնը ${MAX_IMAGE_MB}ՄԲ, թափանցիկ PNG խորհուրդ է տրվում)`}
					file={logo}
					onFileSelect={setLogo}
					existingPreviewUrl={existingUrl ?? existingImage}
					hasExisting={Boolean(existingUrl || existingImage)}
					maxMb={MAX_IMAGE_MB}
					previewBoxClassName="h-20 w-40 p-2"
					imageClassName="max-h-full max-w-full object-contain"
					chooseLabel="Ընտրել լոգո"
					changeLabel="Փոխել լոգոն"
					removeLabel="Հեռացնել լոգոն"
					saving={saving}
					onDeleteExisting={handleDeleteLogo}
					urlValue={logoUrl}
					onUrlChange={setLogoUrl}
					urlLabel="Կամ լոգոյի հղում (URL)"
					urlPlaceholder="https://example.com/logo.png"
					urlOverrideHint="Վերբեռնված լոգոն կօգտագործվի URL-ի փոխարեն:"
				/>
			</div>
		</AdminCard>
	);
}
