import { useEffect, useState } from "react";
import { useAsyncSubmit } from "@/hooks/use-async-submit";
import { updateMe } from "@/lib/api/auth";
import type { UserItem } from "@/lib/api/types";
import { notify } from "@/lib/notify";
import { AccountSettingsAddressCard } from "./AccountSettingsAddressCard";
import { AccountSettingsFooter } from "./AccountSettingsFooter";
import { AccountSettingsNotificationsCard } from "./AccountSettingsNotificationsCard";
import { AccountSettingsPersonalCard } from "./AccountSettingsPersonalCard";
import { type AccountFieldErrors, accountFormSchema, parseAddress } from "./data";

function buildInitialAccountForm(user: UserItem | null) {
	const fullName = user?.name?.trim() ?? "";
	const [firstName = "", ...lastNames] = fullName ? fullName.split(/\s+/) : [];
	return {
		firstName,
		lastName: lastNames.join(" "),
		phone: user?.phone ?? "",
		...parseAddress(user?.address),
	};
}

export function AccountSettingsTab({ currentUser }: { currentUser: UserItem | null }) {
	const email = currentUser?.email ?? "";
	const [formData, setFormData] = useState(() => buildInitialAccountForm(currentUser));
	const [fieldErrors, setFieldErrors] = useState<AccountFieldErrors>({});

	useEffect(() => {
		if (!currentUser) return;
		setFormData(buildInitialAccountForm(currentUser));
	}, [currentUser?.id, currentUser?.name, currentUser?.phone, currentUser?.address, currentUser]);

	const { isSubmitting, error, clearError, run } = useAsyncSubmit({
		fallbackError: "Տվյալները չհաջողվեց պահպանել։ Խնդրում ենք փորձել կրկին։",
		onSuccess: () => {
			setFieldErrors({});
			notify.success("Տվյալները հաջողությամբ պահպանվեցին");
		},
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
		setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
	};

	const handleSave = () => {
		clearError();
		const parsed = accountFormSchema.safeParse(formData);
		if (!parsed.success) {
			const flat = parsed.error.flatten().fieldErrors;
			setFieldErrors({
				firstName: flat.firstName?.[0],
				lastName: flat.lastName?.[0],
				phone: flat.phone?.[0],
				city: flat.city?.[0],
				state: flat.state?.[0],
				zip: flat.zip?.[0],
				country: flat.country?.[0],
			});
			return;
		}
		const { firstName, lastName, phone, city, state, zip, country } = parsed.data;
		void run(() =>
			updateMe({
				name: `${firstName} ${lastName}`.trim(),
				phone,
				address: JSON.stringify({ city, state, zip, country }),
			}),
		);
	};

	return (
		<div className="animate-in fade-in slide-in-from-bottom-3 duration-500 space-y-8 max-w-4xl">
			<AccountSettingsPersonalCard
				formData={formData}
				email={email}
				errors={fieldErrors}
				onChange={handleChange}
			/>

			<AccountSettingsAddressCard
				formData={formData}
				errors={fieldErrors}
				onChange={handleChange}
			/>

			<AccountSettingsNotificationsCard />

			{error && (
				<p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
					{error}
				</p>
			)}

			{/* Footer Actions & Security badge */}
			<AccountSettingsFooter isSaving={isSubmitting} onSave={handleSave} />
		</div>
	);
}
