import { useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminGallerySchema } from "@/lib/admin-validation";
import { createGallery, deleteGallery, updateGallery } from "@/lib/api/gallery";
import type { GalleryItem } from "@/lib/api/types";
import { serverErrorText } from "@/lib/api-errors";

export type GalleryFormValues = {
	title: string;
	text: string;
	image: File | null;
};

const EMPTY_FORM: GalleryFormValues = {
	title: "",
	text: "",
	image: null,
};

export function useGalleryManager({
	onChange,
}: {
	onChange: Dispatch<SetStateAction<GalleryItem[]>>;
}) {
	const [adding, setAdding] = useState(false);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [saving, setSaving] = useState(false);
	const [form, setForm] = useState<GalleryFormValues>(EMPTY_FORM);
	const { confirm } = useConfirm();
	const queryClient = useQueryClient();

	const openAddForm = () => {
		setAdding(true);
		setEditingId(null);
		setForm(EMPTY_FORM);
	};

	const startEdit = (item: GalleryItem) => {
		setAdding(false);
		setEditingId(item.id);
		setForm({ title: item.title, text: item.text ?? "", image: null });
	};

	const closeForm = () => {
		setAdding(false);
		setEditingId(null);
	};

	const handleCreate = async () => {
		if (saving) return;
		const parsed = adminGallerySchema.safeParse(form);
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք վերնագիրը");
			return;
		}
		setSaving(true);
		try {
			const res = await createGallery({ ...parsed.data, image: form.image });
			toast.success("Նկարը ավելացվեց");
			onChange((prev) => [res.data, ...prev]);
			void queryClient.invalidateQueries({ queryKey: ["galleries"] });
			closeForm();
		} catch (err) {
			toast.error(serverErrorText(err, "Ավելացման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	const handleUpdate = async (id: number) => {
		if (saving) return;
		const parsed = adminGallerySchema.safeParse(form);
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք վերնագիրը");
			return;
		}
		setSaving(true);
		try {
			const res = await updateGallery(id, { ...parsed.data, image: form.image });
			toast.success("Նյութը թարմացվեց");
			onChange((prev) => prev.map((g) => (g.id === id ? res.data : g)));
			void queryClient.invalidateQueries({ queryKey: ["galleries"] });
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
			title: "Ջնջե՞լ այս նյութը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել այս նկարը պատկերասրահից:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteGallery(id);
			toast.success("Նյութը ջնջվեց");
			onChange((prev) => prev.filter((g) => g.id !== id));
			void queryClient.invalidateQueries({ queryKey: ["galleries"] });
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
