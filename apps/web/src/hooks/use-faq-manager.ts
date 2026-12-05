import { useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type SetStateAction, useMemo, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminFaqSchema } from "@/lib/admin-validation";
import { createFaq, deleteFaq, updateFaq } from "@/lib/api/faq";
import type { FaqItemData } from "@/lib/api/types";
import { serverErrorText } from "@/lib/api-errors";
export type FaqFormValues = {
	question: string;
	answer: string;
};
export function useFaqManager({
	faqs,
	onChange,
}: {
	faqs: FaqItemData[];
	onChange: Dispatch<SetStateAction<FaqItemData[]>>;
}) {
	const [search, setSearch] = useState("");
	const [adding, setAdding] = useState(false);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [saving, setSaving] = useState(false);
	const [form, setForm] = useState<FaqFormValues>({
		question: "",
		answer: "",
	});
	const queryClient = useQueryClient();
	const filteredFaqs = useMemo(() => {
		const q = search.toLowerCase();
		if (!q) return faqs;
		return faqs.filter(
			(faq) => faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q),
		);
	}, [faqs, search]);
	const handleCreate = async () => {
		if (saving) return;
		const parsed = adminFaqSchema.safeParse(form);
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք հարցը և պատասխանը");
			return;
		}
		setSaving(true);
		try {
			const res = await createFaq(parsed.data);
			toast.success("Հարցը հաջողությամբ ստեղծվեց");
			setForm({ question: "", answer: "" });
			setAdding(false);
			onChange((prev) => [res.data, ...prev]);
			void queryClient.invalidateQueries({ queryKey: ["faqs"] });
		} catch (err) {
			toast.error(serverErrorText(err, "Ստեղծման սխալ"));
		} finally {
			setSaving(false);
		}
	};
	const handleUpdate = async (id: number) => {
		if (saving) return;
		const parsed = adminFaqSchema.safeParse(form);
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք հարցը և պատասխանը");
			return;
		}
		setSaving(true);
		try {
			const res = await updateFaq(id, parsed.data);
			toast.success("Հարցը թարմացվեց");
			setEditingId(null);
			onChange((prev) => prev.map((f) => (f.id === id ? res.data : f)));
			void queryClient.invalidateQueries({ queryKey: ["faqs"] });
		} catch (err) {
			toast.error(serverErrorText(err, "Թարմացման սխալ"));
		} finally {
			setSaving(false);
		}
	};
	const { confirm } = useConfirm();
	const handleDelete = async (id: number) => {
		if (saving) return;
		const isConfirmed = await confirm({
			title: "Ջնջե՞լ այս հարցը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել այս հարցը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteFaq(id);
			toast.success("Հարցը ջնջվեց");
			onChange((prev) => prev.filter((f) => f.id !== id));
			void queryClient.invalidateQueries({ queryKey: ["faqs"] });
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setSaving(false);
		}
	};
	const startEdit = (faq: FaqItemData) => {
		setEditingId(faq.id);
		setForm({
			question: faq.question,
			answer: faq.answer,
		});
		setAdding(false);
	};
	const openAddForm = () => {
		setAdding(true);
		setEditingId(null);
		setForm({
			question: "",
			answer: "",
		});
	};
	const closeForm = () => {
		setAdding(false);
		setEditingId(null);
	};
	return {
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
	};
}
