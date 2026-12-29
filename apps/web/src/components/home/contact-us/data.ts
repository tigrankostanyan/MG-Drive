import type { ContactMessagePayload } from "@/lib/api/contact";
import { safeMailtoHref, safeTelHref } from "@/lib/safe-url";
import type { WorkingHoursRule } from "@/lib/working-hours";

export const DEFAULT_WORKING_HOURS: WorkingHoursRule[] = [
	{ days: ["mon", "tue", "wed", "thu", "fri", "sat"], hours: "10:00 - 21:00" },
];

export const EMPTY_CONTACT_FORM: ContactMessagePayload = {
	name: "",
	lastname: "",
	phone: "",
	email: "",
	subject: "",
	message: "",
};

export const DEFAULT_MAP_IFRAME =
	"https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d1307.3140093843501!2d43.97047926457168!3d40.61927547568689!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1z1Y_VuNW21aHVr9Wh1bbVtdWh1bYgMzIvNCwgQXJ0J2lrLCBBcm1lbmlh!5e1!3m2!1sen!2sam!4v1767787986147!5m2!1sen!2sam";

export const DEFAULT_ADDRESS = "Ք․ Արթիկ Տոնականյան 32/4";

export const DEFAULT_PHONE = "094250251";
export const DEFAULT_PHONE_HREF = "tel:094250251";

export const DEFAULT_EMAIL = "artikautoschool@gmail.com";
export const DEFAULT_EMAIL_HREF = "mailto:artikautoschool@gmail.com";

export function telHref(phone: string | undefined, fallback: string): string {
	return safeTelHref(phone) ?? fallback;
}

export function mailHref(email: string | undefined, fallback: string): string {
	return safeMailtoHref(email) ?? fallback;
}
