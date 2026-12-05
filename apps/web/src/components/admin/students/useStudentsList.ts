import { type Dispatch, type SetStateAction, useMemo, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import type { UserItem } from "@/lib/api/types";
import { bulkDeleteUsers, deleteUser, updateUser } from "@/lib/api/users";
import { serverErrorText } from "@/lib/api-errors";

export type UserRoleFilter = "student" | "user" | "all";

export function useStudentsList({
	students,
	onChange,
}: {
	students: UserItem[];
	onChange: Dispatch<SetStateAction<UserItem[]>>;
}) {
	const [search, setSearch] = useState("");
	const [roleFilter, setRoleFilter] = useState<UserRoleFilter>("student");
	const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set());
	const [isBulkDeleting, setIsBulkDeleting] = useState(false);
	const [currentPage, setCurrentPage] = useState(1);
	const [itemsPerPage, setItemsPerPage] = useState(10);
	const canReorder = search.trim() === "" && roleFilter === "all" && selectedIds.size === 0;
	const handleSearchChange = (value: string) => {
		setSearch(value);
		setCurrentPage(1);
	};
	const handleRoleFilterChange = (role: UserRoleFilter) => {
		setRoleFilter(role);
		setSelectedIds(new Set());
		setCurrentPage(1);
	};
	const roleCounts = useMemo(() => {
		let studentCount = 0;
		let userCount = 0;
		for (const u of students) {
			if (u.role === "user") userCount++;
			else studentCount++;
		}
		return {
			student: studentCount,
			user: userCount,
			all: students.length,
		};
	}, [students]);
	const filtered = useMemo(() => {
		const q = search.toLowerCase();
		return students.filter((s) => {
			if (roleFilter === "student" && s.role === "user") return false;
			if (roleFilter === "user" && s.role !== "user") return false;
			return (
				s.name.toLowerCase().includes(q) ||
				s.email.toLowerCase().includes(q) ||
				s.phone?.includes(search)
			);
		});
	}, [students, search, roleFilter]);
	const paginatedStudents = useMemo(() => {
		const startIndex = (currentPage - 1) * itemsPerPage;
		return filtered.slice(startIndex, startIndex + itemsPerPage);
	}, [filtered, currentPage, itemsPerPage]);
	const totalPages = Math.ceil(filtered.length / itemsPerPage);
	const handleToggleAnalytics = async (user: UserItem) => {
		try {
			const res = await updateUser(user.id, {
				include_in_analytics: !user.include_in_analytics,
			});
			toast.success("Կարգավիճակը փոփոխվեց");
			onChange((prev) => prev.map((u) => (u.id === user.id ? res.data : u)));
		} catch (err) {
			toast.error(serverErrorText(err, "Փոփոխման սխալ"));
		}
	};
	const handleTogglePaid = async (user: UserItem) => {
		const currentlyPaid = Boolean(user.isPaid ?? user.has_paid);
		try {
			const res = await updateUser(user.id, {
				isPaid: !currentlyPaid,
			});
			toast.success("Վճարման կարգավիճակը փոփոխվեց");
			onChange((prev) => prev.map((u) => (u.id === user.id ? res.data : u)));
		} catch (err) {
			toast.error(serverErrorText(err, "Փոփոխման սխալ"));
		}
	};
	const handleChangeRole = async (user: UserItem, newRole: string) => {
		try {
			const res = await updateUser(user.id, {
				role: newRole,
			});
			toast.success("Դերը փոփոխվեց");
			onChange((prev) => prev.map((u) => (u.id === user.id ? res.data : u)));
		} catch (err) {
			toast.error(serverErrorText(err, "Դերի փոփոխման սխալ"));
		}
	};
	const { confirm } = useConfirm();
	const toggleSelect = (id: number) => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};
	const isAllFilteredSelected = useMemo(
		() => filtered.length > 0 && filtered.every((u) => selectedIds.has(u.id)),
		[filtered, selectedIds],
	);
	const toggleSelectAllFiltered = () => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (isAllFilteredSelected) {
				for (const u of filtered) next.delete(u.id);
			} else {
				for (const u of filtered) next.add(u.id);
			}
			return next;
		});
	};
	const clearSelection = () => setSelectedIds(new Set());

	const handleDelete = async (id: number) => {
		const isConfirmed = await confirm({
			title: "Հեռացնե՞լ օգտվողին",
			description:
				"Համոզվա՞ծ եք, որ ցանկանում եք ընդմիշտ հեռացնել այս օգտվողին բազայից։ Գործողությունը անդառնալի է։",
			type: "danger",
		});
		if (!isConfirmed) return;
		try {
			await deleteUser(id);
			toast.success("Օգտվողը ընդմիշտ հեռացվեց բազայից");
			onChange((prev) => prev.filter((u) => u.id !== id));
			setSelectedIds((prev) => {
				if (!prev.has(id)) return prev;
				const next = new Set(prev);
				next.delete(id);
				return next;
			});
		} catch (err) {
			toast.error(serverErrorText(err, "Հեռացման սխալ"));
		}
	};

	const handleBulkDelete = async () => {
		const ids = [...selectedIds];
		if (ids.length === 0) return;
		const isConfirmed = await confirm({
			title: `Հեռացնե՞լ ${ids.length} օգտվողներին`,
			description: `Համոզվա՞ծ եք, որ ցանկանում եք ընդմիշտ հեռացնել ընտրված ${ids.length} օգտվողներին բազայից։ Գործողությունը անդառնալի է։`,
			type: "danger",
		});
		if (!isConfirmed) return;
		setIsBulkDeleting(true);
		try {
			const res = await bulkDeleteUsers(ids);
			const removed = new Set(res.deletedIds ?? ids);
			toast.success(`${removed.size} օգտվող ընդմիշտ հեռացվեց բազայից`);
			onChange((prev) => prev.filter((u) => !removed.has(u.id)));
			setSelectedIds(new Set());
		} catch (err) {
			toast.error(serverErrorText(err, "Զանգվածային հեռացման սխալ"));
		} finally {
			setIsBulkDeleting(false);
		}
	};

	return {
		search,
		handleSearchChange,
		roleFilter,
		handleRoleFilterChange,
		roleCounts,
		selectedIds,
		selectedCount: selectedIds.size,
		isAllFilteredSelected,
		isBulkDeleting,
		toggleSelect,
		toggleSelectAllFiltered,
		clearSelection,
		currentPage,
		setCurrentPage,
		itemsPerPage,
		setItemsPerPage,
		filtered,
		paginatedStudents,
		totalPages,
		canReorder,
		handleToggleAnalytics,
		handleTogglePaid,
		handleChangeRole,
		handleDelete,
		handleBulkDelete,
	};
}

export type StudentsListState = ReturnType<typeof useStudentsList>;
