import { MfaSettingsCard } from "./MfaSettingsCard";
import { DatabaseSection } from "./settings/DatabaseSection";
import { SettingsSubNav } from "./settings/SettingsSubNav";
import type { SettingsSection } from "./settings/settingsSections";

/** Settings tab: Security (2FA) and Database backup/restore. */
export function SettingsManagerView({
	section,
	onSelectSection,
}: {
	section: SettingsSection;
	onSelectSection: (section: SettingsSection) => void;
}) {
	return (
		<div className="space-y-6">
			<SettingsSubNav active={section} onSelect={onSelectSection} />

			<div className="grid grid-cols-1 gap-6">
				{section === "security" && <MfaSettingsCard />}
				{section === "database" && <DatabaseSection />}
			</div>
		</div>
	);
}
