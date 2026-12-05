import { type Dispatch, type SetStateAction, useMemo, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { adminStudentGroupSchema } from "@/lib/admin-validation";
import {
	createStudentGroup,
	deleteStudentGroup,
	updateStudentGroup,
} from "@/lib/api/student-groups";
import type { StudentGroupData } from "@/lib/api/types";
import { serverErrorText } from "@/lib/api-errors";
import { fromDateTimeLocalValue, toDateTimeLocalValue } from "@/lib/group-schedule";
import { makeGroupName } from "./makeGroupName";

export function useStudentGroupsList({
	studentGroups,
	onChange,
}: {
	studentGroups: StudentGroupData[];
	onChange: Dispatch<SetStateAction<StudentGroupData[]>>;
}) {
	const [search, setSearch] = useState("");
	const [adding, setAdding] = useState(false);
	const [editingMode, setEditingMode] = useState<{
		id: number;
		type: "title" | "schedule";
	} | null>(null);
	const [form, setForm] = useState({
		title: "",
		activeFrom: "",
		activeUntil: "",
	});
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [saving, setSaving] = useState(false);
	const [titleError, setTitleError] = useState<string | undefined>(undefined);
	const filteredGroups = useMemo(() => {
		return studentGroups.filter((g) => g.title.toLowerCase().includes(search.toLowerCase()));
	}, [studentGroups, search]);
	const canReorder = search.trim() === "";
	const generateUniqueGroupName = () => setForm((f) => ({ ...f, title: makeGroupName() }));
	const handleFormChange = (field: "title" | "activeFrom" | "activeUntil", value: string) => {
		setForm((f) => ({ ...f, [field]: value }));
		if (field === "title") setTitleError(undefined);
	};
	const handleCreate = async () => {
		if (saving) return;
		const parsed = adminStudentGroupSchema.safeParse({ title: form.title });
		if (!parsed.success) {
			setTitleError(parsed.error.issues[0]?.message ?? "Մուտքագրեք խմբի անվանումը");
			return;
		}
		setSaving(true);
		try {
			const res = await createStudentGroup({ title: parsed.data.title });
			toast.success("Խումբը հաջողությամբ ստեղծվեց");
			setForm({ title: "", activeFrom: "", activeUntil: "" });
			setTitleError(undefined);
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
		const activeFrom = fromDateTimeLocalValue(form.activeFrom);
		const activeUntil = fromDateTimeLocalValue(form.activeUntil);
		const parsed = adminStudentGroupSchema.safeParse({
			title: form.title,
			activeFrom,
			activeUntil,
		});
		if (!parsed.success) {
			const issue = parsed.error.issues[0];
			if (issue?.path[0] === "title") {
				setTitleError(issue.message);
			} else if (issue?.message) {
				toast.error(issue.message);
			}
			return;
		}
		setSaving(true);
		try {
			const res = await updateStudentGroup(id, {
				title: parsed.data.title,
				activeFrom,
				activeUntil,
			});
			toast.success("Խումբը թարմացվեց");
			setEditingMode(null);
			setTitleError(undefined);
			onChange((prev) => prev.map((g) => (g.id === id ? res.data : g)));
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
			title: "Ջնջե՞լ այս խումբը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել այս խումբը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			await deleteStudentGroup(id);
			toast.success("Խումբը ջնջվեց");
			onChange((prev) => prev.filter((g) => g.id !== id));
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setSaving(false);
		}
	};
	const handleBulkDelete = async () => {
		if (saving || selectedIds.length === 0) return;
		const isConfirmed = await confirm({
			title: `Ջնջե՞լ ընտրված ${selectedIds.length} խմբերը`,
			description: "Ընտրված բոլոր ուսանողական խմբերը կջնջվեն անվերադարձ։",
			type: "danger",
		});
		if (!isConfirmed) return;
		setSaving(true);
		try {
			const results = await Promise.allSettled(selectedIds.map((id) => deleteStudentGroup(id)));
			const deletedIds = new Set<number>();
			results.forEach((r, idx) => {
				if (r.status === "fulfilled" && selectedIds[idx] !== undefined) {
					deletedIds.add(selectedIds[idx]);
				}
			});
			if (deletedIds.size > 0) {
				onChange((prev) => prev.filter((g) => !deletedIds.has(g.id)));
				setSelectedIds((prev) => prev.filter((id) => !deletedIds.has(id)));
				toast.success(`Ջնջվեց ${deletedIds.size} խումբ`);
			}
			if (deletedIds.size < selectedIds.length) {
				toast.error("Որոշ խմբեր չհաջողվեց ջնջել");
			}
		} finally {
			setSaving(false);
		}
	};

	const startEdit = (group: StudentGroupData, type: "title" | "schedule") => {
		setEditingMode({ id: group.id, type });
		setTitleError(undefined);
		setForm({
			title: group.title,
			activeFrom: toDateTimeLocalValue(group.activeFrom),
			activeUntil: toDateTimeLocalValue(group.activeUntil),
		});
	};

	return {
		search,
		setSearch,
		adding,
		setAdding,
		editingMode,
		form,
		selectedIds,
		setSelectedIds,
		saving,
		titleError,
		filteredGroups,
		canReorder,
		generateUniqueGroupName,
		handleFormChange,
		handleCreate,
		handleUpdate,
		handleDelete,
		handleBulkDelete,
		handleStartEdit: (group: StudentGroupData) => startEdit(group, "title"),
		handleStartScheduleEdit: (group: StudentGroupData) => startEdit(group, "schedule"),
		handleCancelEdit: () => setEditingMode(null),
	};
}

export type StudentGroupsListState = ReturnType<typeof useStudentGroupsList>;
