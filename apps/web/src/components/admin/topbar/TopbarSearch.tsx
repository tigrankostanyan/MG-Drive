import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { TabType } from "@/components/admin/types";
import { Input } from "@/components/ui/input";
import { TOPBAR_SUBTITLES, TOPBAR_TITLES } from "./topbarLabels";

const SEARCHABLE_TABS = (Object.keys(TOPBAR_TITLES) as TabType[]).map((tab) => ({
	tab,
	title: TOPBAR_TITLES[tab] ?? tab,
	subtitle: TOPBAR_SUBTITLES[tab] ?? "",
}));

export function TopbarSearch({ onSelectTab }: { onSelectTab: (tab: TabType) => void }) {
	const [searchQuery, setSearchQuery] = useState("");
	const [mobileOpen, setMobileOpen] = useState(false);

	const matches = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return [];
		return SEARCHABLE_TABS.filter(
			(item) =>
				item.title.toLowerCase().includes(q) ||
				item.subtitle.toLowerCase().includes(q) ||
				item.tab.toLowerCase().includes(q),
		);
	}, [searchQuery]);

	const handlePick = (tab: TabType) => {
		onSelectTab(tab);
		setSearchQuery("");
		setMobileOpen(false);
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter" && matches[0]) {
			e.preventDefault();
			handlePick(matches[0].tab);
		} else if (e.key === "Escape") {
			setSearchQuery("");
			setMobileOpen(false);
		}
	};

	const renderDropdown = () => {
		if (!searchQuery.trim()) return null;
		return (
			<div className="absolute left-0 right-0 top-full mt-2 z-40 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
				{matches.length === 0 ? (
					<p className="px-4 py-3 text-xs text-slate-400">Բաժին չի գտնվել</p>
				) : (
					<ul className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
						{matches.map((item) => (
							<li key={item.tab}>
								<button
									type="button"
									onClick={() => handlePick(item.tab)}
									className="flex w-full flex-col px-4 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
								>
									<span className="text-xs font-bold text-slate-900 dark:text-white">
										{item.title}
									</span>
									<span className="truncate text-[11px] text-slate-400">{item.subtitle}</span>
								</button>
							</li>
						))}
					</ul>
				)}
			</div>
		);
	};

	return (
		<>
			<button
				type="button"
				onClick={() => setMobileOpen(true)}
				aria-label="Բացել որոնումը"
				className="grid size-10 place-items-center rounded-full border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-accent sm:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
			>
				<Search className="size-4.5" />
			</button>

			<div className="relative hidden sm:block">
				<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
				<Input
					type="text"
					placeholder="Անցնել բաժին..."
					aria-label="Որոնել ադմին բաժին"
					value={searchQuery}
					onChange={(e) => setSearchQuery(e.target.value)}
					onKeyDown={handleKeyDown}
					className="w-48 sm:w-60 md:w-72 rounded-full border-slate-200/80 py-2 pl-9.5 pr-8 text-xs font-medium text-slate-800 shadow-sm outline-none transition-all placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
				/>
				{searchQuery && (
					<button
						type="button"
						onClick={() => setSearchQuery("")}
						aria-label="Մաքրել որոնումը"
						className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
					>
						<X className="size-3.5" />
					</button>
				)}
				{renderDropdown()}
			</div>

			{mobileOpen && (
				<div className="fixed inset-x-0 top-16 z-30 flex items-center gap-2 border-b border-slate-200/60 bg-[#F4F7FE]/95 px-3 py-2 backdrop-blur-xl sm:hidden dark:border-slate-800/80 dark:bg-[#0B0F17]/95">
					<div className="relative flex-1">
						<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
						<Input
							autoFocus
							type="text"
							placeholder="Անցնել բաժին..."
							aria-label="Որոնել ադմին բաժին"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							onKeyDown={handleKeyDown}
							className="w-full rounded-full border-slate-200/80 py-2 pl-9.5 pr-8 text-xs font-medium text-slate-800 shadow-sm outline-none transition-all placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
						/>
						{searchQuery && (
							<button
								type="button"
								onClick={() => setSearchQuery("")}
								aria-label="Մաքրել որոնումը"
								className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
							>
								<X className="size-3.5" />
							</button>
						)}
						{renderDropdown()}
					</div>
					<button
						type="button"
						onClick={() => setMobileOpen(false)}
						aria-label="Փակել որոնումը"
						className="shrink-0 rounded-full px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70"
					>
						Փակել
					</button>
				</div>
			)}
		</>
	);
}
