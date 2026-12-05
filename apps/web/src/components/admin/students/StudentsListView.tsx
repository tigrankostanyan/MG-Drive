import { Check, Loader2, Trash2, X } from "lucide-react";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { SortableGrid } from "@/components/ui/sortable-grid";
import { StudentCard } from "./StudentCard";
import type { StudentsListState, UserRoleFilter } from "./useStudentsList";
import type { StudentsReorderState } from "./useStudentsReorder";

const ROLE_TABS: { key: UserRoleFilter; label: string }[] = [
	{ key: "student", label: "Ուսանողներ" },
	{ key: "user", label: "Սովորական օգտվողներ" },
	{ key: "all", label: "Բոլորը" },
];

const COUNT_LABELS: Record<UserRoleFilter, string> = {
	student: "Ուսանող",
	user: "Սովորական օգտվող",
	all: "Գրանցված օգտվող",
};

export function StudentsListView({
	list,
	reorder,
}: {
	list: StudentsListState;
	reorder: StudentsReorderState;
}) {
	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-center gap-2">
				{ROLE_TABS.map((tab) => {
					const active = list.roleFilter === tab.key;
					const count = list.roleCounts[tab.key];
					return (
						<button
							key={tab.key}
							type="button"
							onClick={() => list.handleRoleFilterChange(tab.key)}
							className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
								active
									? "bg-primary text-white shadow-sm shadow-primary/25"
									: "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
							}`}
						>
							<span>{tab.label}</span>
							<span
								className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
									active
										? "bg-white/20 text-white"
										: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
								}`}
							>
								{count}
							</span>
						</button>
					);
				})}
			</div>
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<SearchInput
					value={list.search}
					onChange={list.handleSearchChange}
					placeholder="Որոնել ըստ անվան, էլ․ փոստի կամ հեռախոսի..."
					inputClassName="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs shadow-xs outline-none focus:border-accent dark:border-slate-800 dark:bg-slate-900"
				/>
				<div className="flex flex-col items-start sm:items-end gap-1">
					<span className="text-xs font-bold text-slate-400">
						{list.filtered.length} {COUNT_LABELS[list.roleFilter]}
					</span>
					{!list.canReorder && (
						<p className="text-[11px] font-semibold text-slate-400">
							* Քաշել-թողնելի հերթականությունը հասանելի է «Բոլորը» դիտման և որոնումն անջատելիս
						</p>
					)}
				</div>
			</div>
			<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
				<button
					type="button"
					disabled={list.filtered.length === 0}
					onClick={list.toggleSelectAllFiltered}
					className="flex items-center gap-2.5 text-xs font-bold text-slate-700 hover:text-slate-950 disabled:opacity-50 cursor-pointer dark:text-slate-200 dark:hover:text-white"
				>
					<span
						className={`grid size-5 place-items-center rounded-md border transition-colors ${
							list.isAllFilteredSelected
								? "border-primary bg-primary text-white"
								: "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
						}`}
					>
						{list.isAllFilteredSelected && <Check className="size-3.5 stroke-[3]" />}
					</span>
					<span>
						{list.isAllFilteredSelected
							? `Հանել բոլորի ընտրությունը (${list.filtered.length})`
							: `Ընտրել բոլորը (${list.filtered.length})`}
					</span>
				</button>
				{list.selectedCount > 0 && (
					<div className="flex flex-wrap items-center gap-2">
						<span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold text-primary">
							Ընտրված է՝ {list.selectedCount}
						</span>
						<button
							type="button"
							onClick={list.clearSelection}
							disabled={list.isBulkDeleting}
							className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
						>
							<X className="size-3.5" />
							<span>Չեղարկել</span>
						</button>
						<button
							type="button"
							onClick={() => void list.handleBulkDelete()}
							disabled={list.isBulkDeleting}
							className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700 disabled:opacity-60 cursor-pointer transition-colors"
						>
							{list.isBulkDeleting ? (
								<Loader2 className="size-3.5 animate-spin" />
							) : (
								<Trash2 className="size-3.5" />
							)}
							<span>Ջնջել ընտրվածները ({list.selectedCount})</span>
						</button>
					</div>
				)}
			</div>
			<SortableGrid
				items={reorder.displayItems}
				enabled={list.canReorder}
				onDragEnd={reorder.handleDragEnd}
				renderItem={({ item, enabled, isOverlay, dragHandle }) => (
					<StudentCard
						user={item}
						enabled={enabled}
						isOverlay={isOverlay}
						dragHandle={dragHandle}
						selected={list.selectedIds.has(item.id)}
						onToggleSelect={list.toggleSelect}
						onToggleAnalytics={list.handleToggleAnalytics}
						onTogglePaid={list.handleTogglePaid}
						onChangeRole={list.handleChangeRole}
						onDelete={list.handleDelete}
					/>
				)}
			/>
			<Pagination
				currentPage={list.currentPage}
				totalPages={list.totalPages}
				onPageChange={list.setCurrentPage}
				itemsPerPage={list.itemsPerPage}
				onItemsPerPageChange={(size) => {
					list.setItemsPerPage(size);
					list.setCurrentPage(1);
				}}
			/>
		</div>
	);
}
