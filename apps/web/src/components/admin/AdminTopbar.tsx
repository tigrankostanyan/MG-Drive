import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AdminNotificationsState } from "@/hooks/use-admin-notifications";
import { NotificationsMenu } from "./topbar/NotificationsMenu";
import { ProfileMenu } from "./topbar/ProfileMenu";
import { TopbarSearch } from "./topbar/TopbarSearch";
import { TopbarTitle } from "./topbar/TopbarTitle";
import type { TabType } from "./types";

export function AdminTopbar({
	activeTab,
	onSelectTab,
	notifications,
	onOpenSidebar,
}: {
	activeTab: TabType;
	onSelectTab: (tab: TabType) => void;
	notifications: AdminNotificationsState;
	onOpenSidebar: () => void;
}) {
	const [openMenu, setOpenMenu] = useState<"notifications" | "profile" | null>(null);
	const menusRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!openMenu) return;
		const onPointerDown = (e: PointerEvent) => {
			if (menusRef.current && !menusRef.current.contains(e.target as Node)) {
				setOpenMenu(null);
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpenMenu(null);
		};
		document.addEventListener("pointerdown", onPointerDown, true);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown, true);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [openMenu]);

	return (
		<header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between gap-2 border-b border-slate-200/60 bg-[#F4F7FE]/90 px-3 backdrop-blur-xl sm:h-20 sm:px-6 md:px-10 dark:border-slate-800/80 dark:bg-[#0B0F17]/90">
			<div className="flex min-w-0 items-center gap-2">
				<button
					type="button"
					onClick={onOpenSidebar}
					aria-label="Բացել ընտրացանկը"
					className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-200/60 active:bg-slate-200 md:hidden dark:text-slate-300 dark:hover:bg-slate-800/70"
				>
					<Menu className="size-5" />
				</button>
				<TopbarTitle activeTab={activeTab} />
			</div>
			<div className="flex shrink-0 items-center gap-2 sm:gap-3.5">
				<TopbarSearch onSelectTab={onSelectTab} />
				<div ref={menusRef} className="flex items-center gap-2 sm:gap-3.5">
					<NotificationsMenu
						notifications={notifications}
						open={openMenu === "notifications"}
						onToggle={() => {
							setOpenMenu((cur) => {
								const next = cur === "notifications" ? null : "notifications";
								if (next === "notifications") notifications.markAllSeen();
								return next;
							});
						}}
						onClose={() => setOpenMenu(null)}
						onSelectTab={onSelectTab}
					/>
					<ProfileMenu
						open={openMenu === "profile"}
						onToggle={() => setOpenMenu((cur) => (cur === "profile" ? null : "profile"))}
						onClose={() => setOpenMenu(null)}
						onSelectTab={onSelectTab}
					/>
				</div>
			</div>
		</header>
	);
}
