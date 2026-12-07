import type { TabType } from "@/components/admin/types";
import { resolveSiteLogoUrl, useSiteSetting } from "@/hooks/use-site-setting";

export function SidebarBrand({ onSelectTab }: { onSelectTab: (tab: TabType) => void }) {
	const siteSetting = useSiteSetting();
	const logoUrl = resolveSiteLogoUrl(siteSetting);

	return (
		<div className="pb-7">
			<button
				type="button"
				onClick={() => onSelectTab("dashboard")}
				aria-label="Անցնել ընդհանուր էջ"
				className="group flex w-full cursor-pointer items-center gap-3 bg-transparent text-left outline-none"
			>
				<img
					src={logoUrl}
					alt="MG Drive"
					width={140}
					height={40}
					decoding="async"
					className="h-10 w-auto max-w-[150px] shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.03]"
				/>
			</button>
		</div>
	);
}
