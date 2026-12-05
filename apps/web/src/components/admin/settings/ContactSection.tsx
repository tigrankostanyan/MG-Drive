import type { Dispatch, SetStateAction } from "react";
import { useContactSettingsForm } from "@/hooks/use-contact-settings-form";
import type { ContactItem } from "@/lib/api/types";
import { ContactCard } from "./ContactCard";
import { MapPicker } from "./MapPicker";

/** Contact settings sub-page: contact details, map, hours, prices and stats. */
export function ContactSection({
	contact,
	onChange,
}: {
	contact: ContactItem | null;
	onChange: Dispatch<SetStateAction<ContactItem | null>>;
}) {
	const {
		phone,
		setPhone,
		email,
		setEmail,
		address,
		setAddress,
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
	} = useContactSettingsForm(contact, onChange);

	return (
		<div className="grid grid-cols-1 gap-6">
			<ContactCard
				phone={phone}
				onPhoneChange={setPhone}
				email={email}
				onEmailChange={setEmail}
				address={address}
				onAddressChange={setAddress}
				facebook={facebook}
				onFacebookChange={setFacebook}
				instagram={instagram}
				onInstagramChange={setInstagram}
				hours={hours}
				onHoursChange={setHours}
				priceTheory={priceTheory}
				onPriceTheoryChange={setPriceTheory}
				pricePractical={pricePractical}
				onPricePracticalChange={setPricePractical}
				pricePackage={pricePackage}
				onPricePackageChange={setPricePackage}
				statTheoryValue={statTheoryValue}
				onStatTheoryValueChange={setStatTheoryValue}
				statTheoryCaption={statTheoryCaption}
				onStatTheoryCaptionChange={setStatTheoryCaption}
				statPracticalValue={statPracticalValue}
				onStatPracticalValueChange={setStatPracticalValue}
				statPracticalCaption={statPracticalCaption}
				onStatPracticalCaptionChange={setStatPracticalCaption}
				statTotalValue={statTotalValue}
				onStatTotalValueChange={setStatTotalValue}
				statTotalCaption={statTotalCaption}
				onStatTotalCaptionChange={setStatTotalCaption}
				errors={errors}
				saving={saving}
				onSave={handleSave}
			/>

			<MapPicker value={mapIframe} onChange={setMapIframe} />
		</div>
	);
}
