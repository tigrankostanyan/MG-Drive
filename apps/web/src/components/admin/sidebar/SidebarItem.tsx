import { GripVertical } from "lucide-react";
import type { TabType } from "@/components/admin/types";
import type { SortableDragHandle } from "@/components/ui/sortable-grid";
import type { MenuDef, MenuTabKey } from "./menuDefs";

export function SidebarItem({
	tabKey,
	def,
	active,
	enabled,
	isDragging = false,
	isDraggingAny = false,
	dragHandle,
	onSelect,
}: {
	tabKey: MenuTabKey;
	def: MenuDef;
	active: boolean;
	enabled: boolean;
	isDragging?: boolean;
	isDraggingAny?: boolean;
	dragHandle: SortableDragHandle | null;
	onSelect?: (tab: TabType) => void;
}) {
	const Icon = def.icon;

	const buttonTone = active
		? `text-white ${isDragging ? "cursor-grabbing bg-primary shadow-md shadow-primary/30" : isDraggingAny ? "bg-primary shadow-md shadow-primary/30" : ""}`
		: isDragging
			? "cursor-grabbing bg-white text-slate-900 dark:bg-[#111622] dark:text-white"
			: isDraggingAny
				? "text-slate-500 dark:text-slate-400"
				: "text-slate-500 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200";

	const gripTone = active
		? "text-white/75 hover:text-white"
		: isDragging
			? "text-slate-500 dark:text-slate-300"
			: "text-slate-300 opacity-70 hover:text-slate-500 hover:opacity-100 dark:text-slate-600 dark:hover:text-slate-300";

	const iconTone = active
		? "text-white"
		: isDragging
			? "text-slate-700 dark:text-slate-200"
			: isDraggingAny
				? "text-slate-400"
				: "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300";

	return (
		<div data-sidebar-tab={tabKey} className="relative flex items-center rounded-xl select-none">
			<button
				type="button"
				{...(enabled && dragHandle ? { ...dragHandle.attributes, ...dragHandle.listeners } : {})}
				onClick={onSelect ? () => onSelect(tabKey) : undefined}
				className={`group relative flex w-full items-center justify-between rounded-xl py-3 pl-9 pr-3.5 text-sm font-bold outline-none transition-colors duration-150 ${
					enabled && !isDragging ? "cursor-pointer" : ""
				} ${buttonTone}`}
			>
				{enabled && (
					<span
						aria-hidden="true"
						className={`absolute left-1.5 z-20 grid touch-none place-items-center rounded-lg p-1 transition-colors duration-150 ${
							isDragging ? "cursor-grabbing" : "cursor-grab active:cursor-grabbing"
						} ${gripTone}`}
					>
						<GripVertical className="size-4" />
					</span>
				)}
				<div className="relative z-10 flex items-center gap-3.5">
					<Icon className={`size-5 transition-colors duration-150 ${iconTone}`} />
					<span>{def.label}</span>
				</div>
				{def.badge !== undefined && def.badge > 0 && (
					<span
						className={`relative z-10 grid place-items-center rounded-full text-[11px] font-black transition-colors duration-150 ${
							def.isPillBadge
								? "size-5.5 bg-rose-500 text-white shadow-xs"
								: active
									? "bg-white/20 px-2 py-0.5 text-white"
									: "bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
						}`}
					>
						{def.badge}
					</span>
				)}
			</button>
		</div>
	);
}
