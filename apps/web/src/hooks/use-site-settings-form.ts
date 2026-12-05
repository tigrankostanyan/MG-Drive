import { useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminSiteSettingSchema } from "@/lib/admin-validation";
import { deleteSiteLogo, type SiteSettingItem, updateSiteSetting } from "@/lib/api/site-setting";
import { serverErrorText } from "@/lib/api-errors";

/** Owns the site logo admin form state and its save/delete requests. */
export function useSiteSettingsForm(
	siteSetting: SiteSettingItem | null | undefined,
	onSiteChange: Dispatch<SetStateAction<SiteSettingItem | null>> | undefined,
) {
	const [logoUrl, setLogoUrl] = useState(siteSetting?.logo_url ?? "");
	const [logo, setLogo] = useState<File | null>(null);
	const [saving, setSaving] = useState(false);
	const { confirm } = useConfirm();
	const queryClient = useQueryClient();

	const resetLogo = () => setLogo(null);

	const handleSave = async () => {
		if (saving) return;
		const parsed = adminSiteSettingSchema.safeParse({
			logoUrl: logo ? "" : logoUrl,
		});
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Սխալ տվյալներ");
			return;
		}
		setSaving(true);
		try {
			const res = await updateSiteSetting({
				logoUrl: logo ? undefined : parsed.data.logoUrl,
				logo,
			});
			toast.success("Լոգոն պահպանվեց");
			setLogo(null);
			onSiteChange?.(res.data);
			queryClient.setQueryData(["site-setting"], res.data);
			void queryClient.invalidateQueries({ queryKey: ["site-setting"] });
		} catch (err) {
			toast.error(serverErrorText(err, "Պահպանման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	const handleDeleteLogo = async () => {
		if (saving) return;
		const isConfirmed = await confirm({
			title: "Ջնջե՞լ լոգոն",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել կայքի լոգոն:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteSiteLogo();
			toast.success("Լոգոն ջնջվեց");
			setLogoUrl("");
			onSiteChange?.((prev) => (prev ? { ...prev, logo_url: null, files: [] } : prev));
			queryClient.setQueryData<SiteSettingItem | null>(["site-setting"], (prev) =>
				prev ? { ...prev, logo_url: null, files: [] } : prev,
			);
			void queryClient.invalidateQueries({ queryKey: ["site-setting"] });
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	return {
		logoUrl,
		setLogoUrl,
		logo,
		setLogo,
		resetLogo,
		saving,
		handleSave,
		handleDeleteLogo,
	};
}
