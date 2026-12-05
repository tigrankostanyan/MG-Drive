import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminProgramCardSchema } from "@/lib/admin-validation";
import { createProgramCard, deleteProgramCard, updateProgramCard } from "@/lib/api/program-card";
import type { ProgramCardItem } from "@/lib/api/types";
import { serverErrorText } from "@/lib/api-errors";

export type ProgramCardFormValues = {
	icon: string;
	label: string;
	value: string;
	unit: string;
	schedule: string;
	note: string;
};

const EMPTY_FORM: ProgramCardFormValues = {
	icon: "car",
	label: "",
	value: "",
	unit: "",
	schedule: "",
	note: "",
};

function toForm(card: ProgramCardItem): ProgramCardFormValues {
	return {
		icon: card.icon,
		label: card.label,
		value: card.value,
		unit: card.unit,
		schedule: card.schedule,
		note: card.note,
	};
}

function toPayload(form: ProgramCardFormValues) {
	return {
		icon: form.icon,
		label: form.label.trim(),
		value: form.value.trim(),
		unit: form.unit.trim(),
		schedule: form.schedule.trim(),
		note: form.note.trim(),
	};
}

export function useProgramCardManager({
	onChange,
}: {
	onChange: Dispatch<SetStateAction<ProgramCardItem[]>>;
}) {
	const [adding, setAdding] = useState(false);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [saving, setSaving] = useState(false);
	const [form, setForm] = useState<ProgramCardFormValues>(EMPTY_FORM);
	const { confirm } = useConfirm();

	const openAddForm = () => {
		setAdding(true);
		setEditingId(null);
		setForm(EMPTY_FORM);
	};

	const startEdit = (card: ProgramCardItem) => {
		setAdding(false);
		setEditingId(card.id);
		setForm(toForm(card));
	};

	const closeForm = () => {
		setAdding(false);
		setEditingId(null);
	};

	const handleCreate = async () => {
		if (saving) return;
		const parsed = adminProgramCardSchema.safeParse(toPayload(form));
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք վերնագիրը");
			return;
		}
		setSaving(true);
		try {
			const res = await createProgramCard(parsed.data);
			toast.success("Քարտը ստեղծվեց");
			onChange((prev) => [...prev, res.data]);
			closeForm();
		} catch (err) {
			toast.error(serverErrorText(err, "Ստեղծման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	const handleUpdate = async (id: number) => {
		if (saving) return;
		const parsed = adminProgramCardSchema.safeParse(toPayload(form));
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք վերնագիրը");
			return;
		}
		setSaving(true);
		try {
			const res = await updateProgramCard(id, parsed.data);
			toast.success("Քարտը թարմացվեց");
			onChange((prev) => prev.map((p) => (p.id === id ? res.data : p)));
			closeForm();
		} catch (err) {
			toast.error(serverErrorText(err, "Թարմացման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	const handleDelete = async (id: number) => {
		if (saving) return;
		const isConfirmed = await confirm({
			title: "Ջնջե՞լ այս քարտը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել այս քարտը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteProgramCard(id);
			toast.success("Քարտը ջնջվեց");
			onChange((prev) => prev.filter((p) => p.id !== id));
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	return {
		adding,
		editingId,
		saving,
		form,
		setForm,
		openAddForm,
		startEdit,
		closeForm,
		handleCreate,
		handleUpdate,
		handleDelete,
	};
}
