import { Trash2 } from "lucide-react";
import { AddGroupForm } from "@/components/admin/AddGroupForm";
import { GroupSearchHeader } from "@/components/admin/GroupSearchHeader";
import { GroupTable } from "@/components/admin/GroupTable";
import type { GroupStudentAssignmentState } from "./useGroupStudentAssignment";
import type { StudentGroupReorderState } from "./useStudentGroupReorder";
import type { StudentGroupsListState } from "./useStudentGroupsList";

export function StudentGroupsListView({
	list,
	reorder,
	assignment,
}: {
	list: StudentGroupsListState;
	reorder: StudentGroupReorderState;
	assignment: GroupStudentAssignmentState;
}) {
	return (
		<>
			<GroupSearchHeader
				search={list.search}
				onSearchChange={list.setSearch}
				onAdd={() => list.setAdding(true)}
			/>
			{list.adding && (
				<AddGroupForm
					form={list.form}
					saving={list.saving}
					error={list.titleError}
					onFormChange={list.handleFormChange}
					onGenerateName={list.generateUniqueGroupName}
					onCancel={() => list.setAdding(false)}
					onSave={list.handleCreate}
				/>
			)}
			{list.selectedIds.length > 0 && (
				<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/70 px-4 py-3 dark:border-rose-900/50 dark:bg-rose-950/30">
					<span className="text-xs font-bold text-rose-700 dark:text-rose-300">
						Ընտրված է {list.selectedIds.length} խումբ
					</span>
					<div className="flex items-center gap-2">
						<button
							type="button"
							onClick={() => list.setSelectedIds([])}
							disabled={list.saving}
							className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white/70 disabled:opacity-50 dark:text-slate-300"
						>
							Չեղարկել
						</button>
						<button
							type="button"
							onClick={() => void list.handleBulkDelete()}
							disabled={list.saving}
							className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
						>
							<Trash2 className="size-3.5" />
							Ջնջել ընտրվածները
						</button>
					</div>
				</div>
			)}
			<GroupTable
				items={reorder.displayItems}
				enabled={list.canReorder}
				onDragEnd={reorder.handleDragEnd}
				selectedIds={list.selectedIds}
				editingMode={list.editingMode}
				form={list.form}
				saving={list.saving}
				titleError={list.titleError}
				onSelectAll={(checked) => {
					if (checked) list.setSelectedIds(list.filteredGroups.map((g) => g.id));
					else list.setSelectedIds([]);
				}}
				onSelectOne={(id, checked) => {
					if (checked) list.setSelectedIds((prev) => [...prev, id]);
					else list.setSelectedIds((prev) => prev.filter((x) => x !== id));
				}}
				onStartEdit={list.handleStartEdit}
				onStartScheduleEdit={list.handleStartScheduleEdit}
				onCancelEdit={list.handleCancelEdit}
				onFormChange={list.handleFormChange}
				onUpdate={list.handleUpdate}
				onDelete={list.handleDelete}
				onStudents={assignment.loadGroupStudents}
			/>
		</>
	);
}
