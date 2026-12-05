import { type Dispatch, type SetStateAction, useMemo, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useClientPagination } from "@/hooks/use-client-pagination";
import { adminTitleItemSchema } from "@/lib/admin-validation";
import { createTest, deleteTest, updateTest } from "@/lib/api/tests";
import type { TestData } from "@/lib/api/types";
import { serverErrorText } from "@/lib/api-errors";

const PAGE_SIZE_COMPACT = 12;
const PAGE_SIZE_COMFORTABLE = 24;
const PAGE_SIZE_ROOMY = 48;
const PAGE_SIZE_EXTRA_LARGE = 96;

/** Page-size choices offered in the tests list; the first one is the default. */
export const TESTS_ITEMS_PER_PAGE_OPTIONS = [
	PAGE_SIZE_COMPACT,
	PAGE_SIZE_COMFORTABLE,
	PAGE_SIZE_ROOMY,
	PAGE_SIZE_EXTRA_LARGE,
];

export function useTestsList({
	tests,
	onChange,
}: {
	tests: TestData[];
	onChange: Dispatch<SetStateAction<TestData[]>>;
}) {
	const [search, setSearch] = useState("");
	const [adding, setAdding] = useState(false);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [formTitle, setFormTitle] = useState("");
	const [saving, setSaving] = useState(false);
	const filteredTests = useMemo(() => {
		return tests.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
	}, [tests, search]);
	const {
		currentPage,
		setCurrentPage,
		itemsPerPage,
		setItemsPerPage,
		totalPages,
		paginatedItems: paginatedTests,
	} = useClientPagination({
		items: filteredTests,
		defaultPerPage: PAGE_SIZE_COMPACT,
		resetKey: search,
	});
	const handleSearchChange = (value: string) => {
		setSearch(value);
		setCurrentPage(1);
	};
	const handleCreate = async () => {
		if (saving) return;
		const parsed = adminTitleItemSchema.safeParse({ title: formTitle });
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք թեստի անվանումը");
			return;
		}
		setSaving(true);
		try {
			const res = await createTest({ title: parsed.data.title });
			toast.success("Թեստը հաջողությամբ ստեղծվեց");
			setFormTitle("");
			setAdding(false);
			onChange((prev) => [res.data, ...prev]);
		} catch (err) {
			toast.error(serverErrorText(err, "Ստեղծման սխալ"));
		} finally {
			setSaving(false);
		}
	};
	const handleUpdate = async (id: number) => {
		if (saving) return;
		const parsed = adminTitleItemSchema.safeParse({ title: formTitle });
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Մուտքագրեք թեստի անվանումը");
			return;
		}
		setSaving(true);
		try {
			const res = await updateTest(id, { title: parsed.data.title });
			toast.success("Թեստը թարմացվեց");
			setEditingId(null);
			onChange((prev) => prev.map((t) => (t.id === id ? res.data : t)));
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
			title: "Ջնջե՞լ այս թեստը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել այս թեստը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteTest(id);
			toast.success("Թեստը ջնջվեց");
			onChange((prev) => prev.filter((t) => t.id !== id));
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setSaving(false);
		}
	};

	return {
		search,
		adding,
		setAdding,
		editingId,
		setEditingId,
		formTitle,
		setFormTitle,
		saving,
		currentPage,
		setCurrentPage,
		itemsPerPage,
		setItemsPerPage,
		filteredTests,
		paginatedTests,
		totalPages,
		handleSearchChange,
		handleCreate,
		handleUpdate,
		handleDelete,
	};
}

export type TestsListState = ReturnType<typeof useTestsList>;
