import type { Dispatch, SetStateAction } from "react";
import type { AboutSettingItem } from "@/lib/api/about-setting";
import type { HeroSettingItem } from "@/lib/api/hero-setting";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import type { ContactItem, ProgramCardItem } from "@/lib/api/types";
import { AboutSettingsCard } from "./AboutSettingsCard";
import { HeroSettingsCard } from "./HeroSettingsCard";
import { ProgramCardsCard } from "./ProgramCardsCard";
import { SiteSettingsCard } from "./SiteSettingsCard";
import { ContactSection } from "./settings/ContactSection";
import { SectionSubNav } from "./settings/SettingsSubNav";
import { SITE_CONTENT_SECTION_DEFS, type SiteContentSection } from "./settings/settingsSections";

/** Site content tab: Contact, Hero, About, Logo, and Study Program management. */
export function SiteContentManagerView({
	section,
	onSelectSection,
	contact,
	onChange,
	heroSetting,
	onHeroChange,
	aboutSetting,
	onAboutChange,
	siteSetting,
	onSiteChange,
	programCards,
	onProgramCardsChange,
}: {
	section: SiteContentSection;
	onSelectSection: (section: SiteContentSection) => void;
	contact: ContactItem | null;
	onChange: Dispatch<SetStateAction<ContactItem | null>>;
	heroSetting?: HeroSettingItem | null;
	onHeroChange?: Dispatch<SetStateAction<HeroSettingItem | null>>;
	aboutSetting?: AboutSettingItem | null;
	onAboutChange?: Dispatch<SetStateAction<AboutSettingItem | null>>;
	siteSetting?: SiteSettingItem | null;
	onSiteChange?: Dispatch<SetStateAction<SiteSettingItem | null>>;
	programCards?: ProgramCardItem[];
	onProgramCardsChange?: Dispatch<SetStateAction<ProgramCardItem[]>>;
}) {
	return (
		<div className="space-y-6">
			<SectionSubNav
				items={SITE_CONTENT_SECTION_DEFS}
				active={section}
				onSelect={onSelectSection}
				ariaLabel="Կայքի կոնտենտի բաժիններ"
			/>

			<div className="grid grid-cols-1 gap-6">
				{section === "contact" && <ContactSection contact={contact} onChange={onChange} />}
				{section === "hero" && (
					<HeroSettingsCard heroSetting={heroSetting} onHeroChange={onHeroChange} />
				)}
				{section === "about" && (
					<AboutSettingsCard aboutSetting={aboutSetting} onAboutChange={onAboutChange} />
				)}
				{section === "logo" && (
					<SiteSettingsCard siteSetting={siteSetting} onSiteChange={onSiteChange} />
				)}
				{section === "plans" && programCards && onProgramCardsChange && (
					<ProgramCardsCard programCards={programCards} onChange={onProgramCardsChange} />
				)}
			</div>
		</div>
	);
}
