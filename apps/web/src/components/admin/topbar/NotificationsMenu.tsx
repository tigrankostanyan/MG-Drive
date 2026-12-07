import { Bell, Mail, X } from "lucide-react";
import type { TabType } from "@/components/admin/types";
import type { AdminNotificationsState } from "@/hooks/use-admin-notifications";

/** How many recent notifications the dropdown previews before "view all". */
const PREVIEW_LIMIT = 6;

export function NotificationsMenu({
	notifications,
	open,
	onToggle,
	onClose,
	onSelectTab,
}: {
	notifications: AdminNotificationsState;
	open: boolean;
	onToggle: () => void;
	onClose: () => void;
	onSelectTab: (tab: TabType) => void;
}) {
	const goToRegistrations = () => {
		notifications.markAllSeen();
		onSelectTab("registrations");
		onClose();
	};

	return (
		<div className="relative">
			<button
				type="button"
				onClick={onToggle}
				title="Ծանուցումներ"
				className="relative grid size-10 place-items-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-accent cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
			>
				<Bell className="size-4.5" />
				{notifications.unseenCount > 0 && (
					<span className="absolute top-2 right-2 size-2.5 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
				)}
			</button>
			{open && (
				<div className="fixed inset-x-3 top-[4.5rem] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-3 w-auto sm:w-96 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10 z-50 tab-content-enter dark:border-slate-800 dark:bg-[#111622]">
					<div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
						<div className="flex items-center gap-2">
							<h4 className="text-sm font-black text-slate-900 dark:text-white">Ծանուցումներ</h4>
							<span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-extrabold text-primary dark:bg-primary/20 dark:text-primary">
								{notifications.items.length}
							</span>
						</div>
						<div className="flex items-center gap-3">
							{notifications.items.length > 0 && (
								<button
									type="button"
									onClick={notifications.dismissAll}
									className="text-xs font-semibold text-rose-500 hover:text-rose-600 cursor-pointer"
								>
									Մաքրել բոլորը
								</button>
							)}
							<button
								type="button"
								onClick={onClose}
								className="text-xs font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
							>
								Փակել
							</button>
						</div>
					</div>
					<div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto">
						{notifications.items.length === 0 ? (
							<div className="py-6 text-center text-xs text-slate-400">Նոր ծանուցումներ չկան</div>
						) : (
							notifications.items.slice(0, PREVIEW_LIMIT).map((item) => (
								<div
									key={item.key}
									className="flex w-full items-start gap-2 p-2.5 rounded-xl hover:bg-slate-50 transition-colors dark:hover:bg-slate-800/50"
								>
									<button
										type="button"
										onClick={goToRegistrations}
										className="flex flex-1 items-start gap-3 min-w-0 cursor-pointer text-left"
									>
										<div
											className={`size-8 rounded-full grid place-items-center shrink-0 text-xs font-bold ${
												item.kind === "contact"
													? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
													: "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary"
											}`}
										>
											{item.kind === "contact" ? (
												<Mail className="size-3.5" />
											) : item.name ? (
												item.name[0]?.toUpperCase()
											) : (
												"Հ"
											)}
										</div>
										<div className="flex-1 min-w-0">
											<p className="text-xs font-bold text-slate-900 truncate dark:text-slate-100">
												{item.kind === "contact"
													? `Կոնտակտի հաղորդագրություն: ${item.name}`
													: `Նոր գրանցման հայտ: ${item.name}`}
											</p>
											<p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
											<p className="text-[10px] text-slate-400 mt-0.5">Անցնել հայտերի բաժին →</p>
										</div>
									</button>
									<button
										type="button"
										onClick={() => notifications.dismissOne(item.key)}
										title="Մաքրել ծանուցումը"
										aria-label="Մաքրել ծանուցումը"
										className="grid size-6 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors cursor-pointer dark:hover:bg-slate-700 dark:hover:text-slate-200"
									>
										<X className="size-3.5" />
									</button>
								</div>
							))
						)}
					</div>
					<div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
						<button
							type="button"
							onClick={goToRegistrations}
							className="text-xs font-bold text-primary hover:underline cursor-pointer"
						>
							Դիտել բոլոր հայտերը ({notifications.totalCount})
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
