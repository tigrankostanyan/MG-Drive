import { useState } from "react";
import type { AdminPanel } from "@/hooks/use-admin-panel";
import { AdminTabGate } from "./AdminTabGate";
import {
	DashboardView,
	FaqManagerView,
	GalleryManagerView,
	GroupQuestionsManagerView,
	RegistrationsManagerView,
	SettingsManagerView,
	SiteContentManagerView,
	StudentAnalyticsManagerView,
	StudentGroupsManagerView,
	StudentsManagerView,
	TestsManagerView,
} from "./lazy-views";
import {
	type AdminSection,
	SETTINGS_SECTIONS,
	type SettingsSection,
	SITE_CONTENT_SECTIONS,
	type SiteContentSection,
} from "./settings/settingsSections";
import type { TabType } from "./types";

type Props = {
	tab: TabType;
	section?: AdminSection | undefined;
	panel: AdminPanel;
	onSelectTab: (tab: TabType) => void;
	onSelectSection: (section: AdminSection) => void;
};

function isSettingsSection(value: AdminSection | undefined): value is SettingsSection {
	return value !== undefined && (SETTINGS_SECTIONS as readonly string[]).includes(value);
}

function isSiteContentSection(value: AdminSection | undefined): value is SiteContentSection {
	return value !== undefined && (SITE_CONTENT_SECTIONS as readonly string[]).includes(value);
}

export function AdminTabContent({ tab, section, panel, onSelectTab, onSelectSection }: Props) {
	const [analyticsGroupId, setAnalyticsGroupId] = useState<number | undefined>(undefined);

	const handleViewGroupAnalytics = (groupId: number) => {
		setAnalyticsGroupId(groupId);
		onSelectTab("student-analytics");
	};

	if (tab === "dashboard") {
		return (
			<AdminTabGate
				tab={tab}
				resources={[
					panel.groups,
					panel.tests,
					panel.students,
					panel.registrations,
					panel.contactMessages,
				]}
			>
				<DashboardView
					stats={panel.stats}
					groups={panel.groups.data}
					tests={panel.tests.data}
					registrations={panel.registrations.data}
					onSelectTab={onSelectTab}
				/>
			</AdminTabGate>
		);
	}
	if (tab === "student-analytics") {
		return (
			<AdminTabGate tab={tab} resources={[panel.studentGroups]}>
				<StudentAnalyticsManagerView
					key={analyticsGroupId ?? "all"}
					studentGroups={panel.studentGroups.data}
					initialGroupId={analyticsGroupId}
				/>
			</AdminTabGate>
		);
	}
	if (tab === "student-groups") {
		return (
			<AdminTabGate tab={tab} resources={[panel.studentGroups]}>
				<StudentGroupsManagerView
					studentGroups={panel.studentGroups.data}
					onChange={panel.studentGroups.setData}
					onViewAnalytics={handleViewGroupAnalytics}
				/>
			</AdminTabGate>
		);
	}
	if (tab === "tests") {
		return (
			<AdminTabGate tab={tab} resources={[panel.tests]}>
				<TestsManagerView tests={panel.tests.data} onChange={panel.tests.setData} />
			</AdminTabGate>
		);
	}
	if (tab === "groups") {
		return (
			<AdminTabGate tab={tab} resources={[panel.groups]}>
				<GroupQuestionsManagerView
					groups={panel.groups.data}
					onChange={panel.groups.setData}
					onReload={panel.reloadGroups}
				/>
			</AdminTabGate>
		);
	}
	if (tab === "students") {
		return (
			<AdminTabGate tab={tab} resources={[panel.students]}>
				<StudentsManagerView students={panel.students.data} onChange={panel.students.setData} />
			</AdminTabGate>
		);
	}
	if (tab === "registrations") {
		return (
			<AdminTabGate tab={tab} resources={[panel.registrations, panel.contactMessages]}>
				<RegistrationsManagerView
					registrations={panel.registrations.data}
					onChange={panel.registrations.setData}
					contactMessages={panel.contactMessages.data}
					onContactMessagesChange={panel.contactMessages.setData}
				/>
			</AdminTabGate>
		);
	}
	if (tab === "site-content") {
		return (
			<AdminTabGate
				tab={tab}
				resources={[
					panel.contact,
					panel.heroSetting,
					panel.aboutSetting,
					panel.siteSetting,
					panel.programCards,
				]}
			>
				<SiteContentManagerView
					section={isSiteContentSection(section) ? section : "contact"}
					onSelectSection={onSelectSection}
					contact={panel.contact.data}
					onChange={panel.contact.setData}
					heroSetting={panel.heroSetting.data}
					onHeroChange={panel.heroSetting.setData}
					aboutSetting={panel.aboutSetting.data}
					onAboutChange={panel.aboutSetting.setData}
					siteSetting={panel.siteSetting.data}
					onSiteChange={panel.siteSetting.setData}
					programCards={panel.programCards.data}
					onProgramCardsChange={panel.programCards.setData}
				/>
			</AdminTabGate>
		);
	}
	if (tab === "settings") {
		return (
			<SettingsManagerView
				section={isSettingsSection(section) ? section : "security"}
				onSelectSection={onSelectSection}
			/>
		);
	}
	if (tab === "gallery") {
		return (
			<AdminTabGate tab={tab} resources={[panel.galleries]}>
				<GalleryManagerView galleries={panel.galleries.data} onChange={panel.galleries.setData} />
			</AdminTabGate>
		);
	}
	if (tab === "faq") {
		return (
			<AdminTabGate tab={tab} resources={[panel.faqs]}>
				<FaqManagerView faqs={panel.faqs.data} onChange={panel.faqs.setData} />
			</AdminTabGate>
		);
	}
	return null;
}
