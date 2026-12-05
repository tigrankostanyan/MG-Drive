import {
	BookOpen,
	Database,
	Image,
	Info,
	type LucideIcon,
	Phone,
	ShieldCheck,
	TextCursorInput,
} from "lucide-react";

export const SETTINGS_SECTIONS = ["security", "database"] as const;

export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

export const SITE_CONTENT_SECTIONS = ["contact", "hero", "about", "logo", "plans"] as const;

export type SiteContentSection = (typeof SITE_CONTENT_SECTIONS)[number];

export type AdminSection = SettingsSection | SiteContentSection;

export type SectionDef<T extends string = string> = {
	key: T;
	label: string;
	description: string;
	icon: LucideIcon;
};

export type SettingsSectionDef = SectionDef<SettingsSection>;
export type SiteContentSectionDef = SectionDef<SiteContentSection>;

export const SITE_CONTENT_SECTION_DEFS: SiteContentSectionDef[] = [
	{
		key: "contact",
		label: "Կոնտակտ",
		description: "Հեռախոս, էլ. փոստ, հասցե, սոցիալական ցանցեր, քարտեզ, ժամեր և գներ",
		icon: Phone,
	},
	{
		key: "hero",
		label: "Գլխավոր էջ",
		description: "Գլխավոր էջի վերնագիր, ենթավերնագիր և կոճակներ",
		icon: TextCursorInput,
	},
	{
		key: "about",
		label: "Մեր մասին",
		description: "«Մեր մասին» բաժնի վերնագիր, տեքստ և նկար",
		icon: Info,
	},
	{
		key: "logo",
		label: "Կայքի լոգո",
		description: "Կայքի լոգոն, որը ցուցադրվում է վերնագրում և ստորագրությունում",
		icon: Image,
	},
	{
		key: "plans",
		label: "Ուսումնական ծրագիր",
		description: "Ուսուցման փուլերի և գլխավոր էջի ծրագրի քարտերի կառավարում",
		icon: BookOpen,
	},
];

export const SETTINGS_SECTION_DEFS: SettingsSectionDef[] = [
	{
		key: "security",
		label: "Անվտանգություն",
		description: "Երկգործոն նույնականացում (2FA) և հաշվի պաշտպանություն",
		icon: ShieldCheck,
	},
	{
		key: "database",
		label: "Տվյալների բազա",
		description: "SQL դամբի արտահանում և ներմուծում (mysqldump)",
		icon: Database,
	},
];
