import { SETTINGS_SECTION_DEFS, type SectionDef, type SettingsSection } from "./settingsSections";

/** Generic horizontal sub-navigation for admin multi-section tabs. */
export function SectionSubNav<T extends string>({
	items,
	active,
	onSelect,
	ariaLabel,
}: {
	items: readonly SectionDef<T>[];
	active: T;
	onSelect: (section: T) => void;
	ariaLabel: string;
}) {
	return (
		<nav
			aria-label={ariaLabel}
			className="flex gap-2 overflow-x-auto no-scrollbar rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-[#0B0F17]"
		>
			{items.map((def) => (
				<SectionSubNavItem
					key={def.key}
					def={def}
					active={active === def.key}
					onSelect={onSelect}
				/>
			))}
		</nav>
	);
}

/** Horizontal sub-navigation for the settings tab. */
export function SettingsSubNav({
	active,
	onSelect,
}: {
	active: SettingsSection;
	onSelect: (section: SettingsSection) => void;
}) {
	return (
		<SectionSubNav
			items={SETTINGS_SECTION_DEFS}
			active={active}
			onSelect={onSelect}
			ariaLabel="Կարգավորումների բաժիններ"
		/>
	);
}

function SectionSubNavItem<T extends string>({
	def,
	active,
	onSelect,
}: {
	def: SectionDef<T>;
	active: boolean;
	onSelect: (section: T) => void;
}) {
	const Icon = def.icon;
	return (
		<button
			type="button"
			onClick={() => onSelect(def.key)}
			aria-current={active ? "page" : undefined}
			className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
				active
					? "bg-primary text-white shadow-md shadow-primary/25"
					: "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60"
			}`}
		>
			<Icon className="size-4.5" />
			<span>{def.label}</span>
		</button>
	);
}
