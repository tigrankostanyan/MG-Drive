import type { Dispatch, SetStateAction } from "react";
import { useFaqManager } from "@/hooks/use-faq-manager";
import type { FaqItemData } from "@/lib/api/types";
import { FaqFilters } from "./faq/FaqFilters";
import { FaqFormCard } from "./faq/FaqFormCard";
import { FaqList } from "./faq/FaqList";

export function FaqManagerView({
	faqs,
	onChange,
}: {
	faqs: FaqItemData[];
	onChange: Dispatch<SetStateAction<FaqItemData[]>>;
}) {
	const {
		search,
		setSearch,
		adding,
		editingId,
		saving,
		form,
		setForm,
		filteredFaqs,
		handleCreate,
		handleUpdate,
		handleDelete,
		startEdit,
		openAddForm,
		closeForm,
	} = useFaqManager({ faqs, onChange });

	return (
		<div className="space-y-6">
			<FaqFilters search={search} onSearchChange={setSearch} onAdd={openAddForm} />
			{(adding || editingId !== null) && (
				<FaqFormCard
					adding={adding}
					form={form}
					saving={saving}
					onFormChange={setForm}
					onCancel={closeForm}
					onSubmit={adding || editingId === null ? handleCreate : () => handleUpdate(editingId)}
				/>
			)}
			<FaqList
				faqs={filteredFaqs}
				editingId={editingId}
				saving={saving}
				onEdit={startEdit}
				onDelete={handleDelete}
			/>
		</div>
	);
}
