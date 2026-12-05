import {
	Banknote,
	Car,
	Facebook,
	GraduationCap,
	Instagram,
	Mail,
	MapPin,
	Phone,
	Settings2,
	Timer,
} from "lucide-react";
import { AdminCard } from "@/components/admin/AdminCard";
import { IconField } from "@/components/admin/AdminFields";
import { SaveButton } from "@/components/admin/SaveButton";
import type { ContactFormErrors } from "@/hooks/use-contact-settings-form";
import type { WorkingHoursRule } from "@/lib/working-hours";
import { WorkingHoursEditor } from "./WorkingHoursEditor";

export function ContactCard({
	phone,
	onPhoneChange,
	email,
	onEmailChange,
	address,
	onAddressChange,
	facebook,
	onFacebookChange,
	instagram,
	onInstagramChange,
	hours,
	onHoursChange,
	priceTheory,
	onPriceTheoryChange,
	pricePractical,
	onPricePracticalChange,
	pricePackage,
	onPricePackageChange,
	statTheoryValue,
	onStatTheoryValueChange,
	statTheoryCaption,
	onStatTheoryCaptionChange,
	statPracticalValue,
	onStatPracticalValueChange,
	statPracticalCaption,
	onStatPracticalCaptionChange,
	statTotalValue,
	onStatTotalValueChange,
	statTotalCaption,
	onStatTotalCaptionChange,
	errors,
	saving,
	onSave,
}: {
	phone: string;
	onPhoneChange: (value: string) => void;
	email: string;
	onEmailChange: (value: string) => void;
	address: string;
	onAddressChange: (value: string) => void;
	facebook: string;
	onFacebookChange: (value: string) => void;
	instagram: string;
	onInstagramChange: (value: string) => void;
	hours: WorkingHoursRule[];
	onHoursChange: (value: WorkingHoursRule[]) => void;
	priceTheory: string;
	onPriceTheoryChange: (value: string) => void;
	pricePractical: string;
	onPricePracticalChange: (value: string) => void;
	pricePackage: string;
	onPricePackageChange: (value: string) => void;
	statTheoryValue: string;
	onStatTheoryValueChange: (value: string) => void;
	statTheoryCaption: string;
	onStatTheoryCaptionChange: (value: string) => void;
	statPracticalValue: string;
	onStatPracticalValueChange: (value: string) => void;
	statPracticalCaption: string;
	onStatPracticalCaptionChange: (value: string) => void;
	statTotalValue: string;
	onStatTotalValueChange: (value: string) => void;
	statTotalCaption: string;
	onStatTotalCaptionChange: (value: string) => void;
	errors: ContactFormErrors;
	saving: boolean;
	onSave: () => void;
}) {
	return (
		<AdminCard
			icon={Settings2}
			iconClassName="bg-[image:var(--gradient-accent)] shadow-lg shadow-accent/30"
			stripClassName="bg-[image:var(--gradient-accent)] opacity-10"
			title="Կոնտակտային Տվյալներ"
			description="Կառավարեք ձեր կազմակերպության հիմնական կոնտակտները, որոնք կերևան կայքի տարբեր բաժիններում։"
			footer={<SaveButton saving={saving} label="Պահպանել Փոփոխությունները" onClick={onSave} />}
		>
			<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
				<IconField
					label="Հեռախոսահամար"
					icon={Phone}
					type="tel"
					autoComplete="tel"
					value={phone}
					error={errors.phone}
					onChange={(e) => onPhoneChange(e.target.value)}
				/>
				<IconField
					label="Էլ․ Փոստ"
					icon={Mail}
					type="email"
					autoComplete="email"
					value={email}
					error={errors.email}
					onChange={(e) => onEmailChange(e.target.value)}
				/>
				<IconField
					label="Հասցե"
					icon={MapPin}
					containerClassName="md:col-span-2"
					autoComplete="street-address"
					value={address}
					error={errors.address}
					onChange={(e) => onAddressChange(e.target.value)}
				/>
				<IconField
					label="Facebook Էջ"
					icon={Facebook}
					accent="facebook"
					value={facebook}
					onChange={(e) => onFacebookChange(e.target.value)}
				/>
				<IconField
					label="Instagram Էջ"
					icon={Instagram}
					accent="instagram"
					value={instagram}
					onChange={(e) => onInstagramChange(e.target.value)}
				/>
				<WorkingHoursEditor
					containerClassName="md:col-span-2"
					value={hours}
					onChange={onHoursChange}
				/>
				<IconField
					label="Տեսական դասընթացի գին (դրամ)"
					icon={GraduationCap}
					type="number"
					inputMode="numeric"
					min={0}
					value={priceTheory}
					onChange={(e) => onPriceTheoryChange(e.target.value)}
				/>
				<IconField
					label="Գործնական վարման գին (դրամ/ժամ)"
					icon={Car}
					type="number"
					inputMode="numeric"
					min={0}
					value={pricePractical}
					onChange={(e) => onPricePracticalChange(e.target.value)}
				/>
				<IconField
					label="Ամբողջական փաթեթի գին (դրամ)"
					icon={Banknote}
					containerClassName="md:col-span-2"
					type="number"
					inputMode="numeric"
					min={0}
					value={pricePackage}
					onChange={(e) => onPricePackageChange(e.target.value)}
				/>
			</div>
			<div className="mt-8 border-t border-slate-200/80 pt-8">
				<h4 className="mb-1 text-sm font-bold text-slate-800">Դասընթացի Տևողություն</h4>
				<p className="mb-6 text-xs text-slate-500">
					Այս արժեքները ցուցադրվում են «Ուսուցման ընթացք» էջի վիճակագրական բաժնում։
				</p>
				<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
					<IconField
						label="Տեսություն ․ արժեք"
						icon={Timer}
						placeholder="Օր.՝ 30"
						value={statTheoryValue}
						onChange={(e) => onStatTheoryValueChange(e.target.value)}
					/>
					<IconField
						label="Տեսություն ․ նկարագրություն"
						icon={Timer}
						placeholder="Օր.՝ Շաբաթական 3 անգամ"
						value={statTheoryCaption}
						onChange={(e) => onStatTheoryCaptionChange(e.target.value)}
					/>
					<IconField
						label="Պրակտիկա ․ արժեք"
						icon={Timer}
						placeholder="Օր.՝ 10-24"
						value={statPracticalValue}
						onChange={(e) => onStatPracticalValueChange(e.target.value)}
					/>
					<IconField
						label="Պրակտիկա ․ նկարագրություն"
						icon={Timer}
						placeholder="Օր.՝ Անհատական գրաֆիկով"
						value={statPracticalCaption}
						onChange={(e) => onStatPracticalCaptionChange(e.target.value)}
					/>
					<IconField
						label="Ընդհանուր ․ արժեք"
						icon={Timer}
						placeholder="Օր.՝ 2.5"
						value={statTotalValue}
						onChange={(e) => onStatTotalValueChange(e.target.value)}
					/>
					<IconField
						label="Ընդհանուր ․ նկարագրություն"
						icon={Timer}
						placeholder="Օր.՝ Մինչև պետական քննություն"
						value={statTotalCaption}
						onChange={(e) => onStatTotalCaptionChange(e.target.value)}
					/>
				</div>
			</div>
		</AdminCard>
	);
}
