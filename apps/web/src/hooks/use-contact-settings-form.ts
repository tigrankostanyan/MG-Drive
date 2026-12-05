import { useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { adminContactSettingsSchema } from "@/lib/admin-validation";
import { updateContactInfo } from "@/lib/api/contact";
import type { ContactItem } from "@/lib/api/types";
import { serverErrorText } from "@/lib/api-errors";
import { normalizeWorkingHours, type WorkingHoursRule } from "@/lib/working-hours";

const toNullableInt = (value: string): number | null => {
	const trimmed = value.trim();
	if (!trimmed) return null;
	const parsed = Number(trimmed);
	return Number.isInteger(parsed) ? parsed : null;
};

export interface ContactFormErrors {
	phone?: string | undefined;
	email?: string | undefined;
	address?: string | undefined;
}

export function useContactSettingsForm(
	contact: ContactItem | null,
	onChange: Dispatch<SetStateAction<ContactItem | null>>,
) {
	const [phone, setPhone] = useState(contact?.phone || "");
	const [email, setEmail] = useState(contact?.email || "");
	const [address, setAddress] = useState(contact?.address || "");
	const [facebook, setFacebook] = useState(contact?.facebook || "");
	const [instagram, setInstagram] = useState(contact?.instagram || "");
	const [mapIframe, setMapIframe] = useState(contact?.map_iframe || "");
	const [hours, setHours] = useState<WorkingHoursRule[]>(
		normalizeWorkingHours(contact?.workingHours),
	);
	const [priceTheory, setPriceTheory] = useState(
		contact?.priceTheory != null ? String(contact.priceTheory) : "",
	);
	const [pricePractical, setPricePractical] = useState(
		contact?.pricePractical != null ? String(contact.pricePractical) : "",
	);
	const [pricePackage, setPricePackage] = useState(
		contact?.pricePackage != null ? String(contact.pricePackage) : "",
	);
	const [statTheoryValue, setStatTheoryValue] = useState(contact?.statTheoryValue || "");
	const [statTheoryCaption, setStatTheoryCaption] = useState(contact?.statTheoryCaption || "");
	const [statPracticalValue, setStatPracticalValue] = useState(contact?.statPracticalValue || "");
	const [statPracticalCaption, setStatPracticalCaption] = useState(
		contact?.statPracticalCaption || "",
	);
	const [statTotalValue, setStatTotalValue] = useState(contact?.statTotalValue || "");
	const [statTotalCaption, setStatTotalCaption] = useState(contact?.statTotalCaption || "");
	const [saving, setSaving] = useState(false);
	const [errors, setErrors] = useState<ContactFormErrors>({});
	// Sync shared `["contact-info"]` query cache on save.
	const queryClient = useQueryClient();

	const clearError = (key: keyof ContactFormErrors) =>
		setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

	const handleSave = async () => {
		if (saving) return;
		const parsed = adminContactSettingsSchema.safeParse({
			phone,
			email,
			address,
			facebook,
			instagram,
			map_iframe: mapIframe,
			priceTheory: toNullableInt(priceTheory),
			pricePractical: toNullableInt(pricePractical),
			pricePackage: toNullableInt(pricePackage),
			statTheoryValue,
			statTheoryCaption,
			statPracticalValue,
			statPracticalCaption,
			statTotalValue,
			statTotalCaption,
		});
		if (!parsed.success) {
			const flat = parsed.error.flatten().fieldErrors;
			setErrors({
				phone: flat.phone?.[0],
				email: flat.email?.[0],
				address: flat.address?.[0],
			});
			const firstIssue = parsed.error.issues[0]?.message;
			if (firstIssue) toast.error(firstIssue);
			return;
		}
		setErrors({});
		setSaving(true);
		try {
			const res = await updateContactInfo({
				...parsed.data,
				workingHours: hours.filter((rule) => rule.days.length > 0 || rule.hours.trim()),
			});
			toast.success("Կոնտակտային տվյալները հաջողությամբ պահպանվեցին");
			queryClient.setQueryData(["contact-info"], res.data);
			onChange(res.data);
		} catch (err) {
			toast.error(serverErrorText(err, "Պահպանման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	return {
		phone,
		setPhone: (value: string) => {
			setPhone(value);
			clearError("phone");
		},
		email,
		setEmail: (value: string) => {
			setEmail(value);
			clearError("email");
		},
		address,
		setAddress: (value: string) => {
			setAddress(value);
			clearError("address");
		},
		facebook,
		setFacebook,
		instagram,
		setInstagram,
		mapIframe,
		setMapIframe,
		hours,
		setHours,
		priceTheory,
		setPriceTheory,
		pricePractical,
		setPricePractical,
		pricePackage,
		setPricePackage,
		statTheoryValue,
		setStatTheoryValue,
		statTheoryCaption,
		setStatTheoryCaption,
		statPracticalValue,
		setStatPracticalValue,
		statPracticalCaption,
		setStatPracticalCaption,
		statTotalValue,
		setStatTotalValue,
		statTotalCaption,
		setStatTotalCaption,
		errors,
		saving,
		handleSave,
	};
}
