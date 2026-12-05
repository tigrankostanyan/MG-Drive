import type { TabType } from "@/components/admin/types";
import { TOPBAR_SUBTITLES, TOPBAR_TITLES } from "./topbarLabels";

export function TopbarTitle({ activeTab }: { activeTab: TabType }) {
	return (
		<div className="min-w-0">
			<h1
				key={`title-${activeTab}`}
				className="tab-content-enter truncate text-lg sm:text-2xl md:text-[28px] font-black tracking-tight text-slate-900 dark:text-white"
			>
				{TOPBAR_TITLES[activeTab]}
			</h1>
			<p className="hidden truncate text-xs text-slate-400 font-medium mt-0.5 sm:block">
				{TOPBAR_SUBTITLES[activeTab]}
			</p>
		</div>
	);
}
