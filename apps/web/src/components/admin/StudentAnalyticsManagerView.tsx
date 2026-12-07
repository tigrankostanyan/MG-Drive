import { Loader2, Power, RotateCcw, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { CustomSelect } from "@/components/ui/custom-select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import type { StudentGroupData } from "@/lib/api/types";
import { StudentAnalyticsSummaryCards } from "./student-analytics/StudentAnalyticsSummaryCards";
import { StudentAnalyticsTableRow } from "./student-analytics/StudentAnalyticsTableRow";
import { useStudentAnalytics } from "./student-analytics/useStudentAnalytics";

export function StudentAnalyticsManagerView({
	studentGroups = [],
	initialGroupId,
}: {
	studentGroups?: StudentGroupData[];
	initialGroupId?: number | string | undefined;
}) {
	const {
		students,
		summary,
		loading,
		search,
		setSearch,
		selectedGroupId,
		setSelectedGroupId,
		selectedStatus,
		setSelectedStatus,
		expandedStudentId,
		toggleExpand,
		togglingIds,
		bulkToggling,
		allActive,
		handleToggleOne,
		handleBulkToggle,
		reload,
	} = useStudentAnalytics({ initialGroupId });

	// Pagination
	const [currentPage, setCurrentPage] = useState(1);
	const [itemsPerPage, setItemsPerPage] = useState(10);

	const paginatedStudents = useMemo(() => {
		const start = (currentPage - 1) * itemsPerPage;
		return students.slice(start, start + itemsPerPage);
	}, [students, currentPage, itemsPerPage]);

	const totalPages = Math.ceil(students.length / itemsPerPage);

	const selectedGroup = useMemo(() => {
		if (selectedGroupId === "all") return null;
		return studentGroups.find((g) => String(g.id) === String(selectedGroupId));
	}, [selectedGroupId, studentGroups]);

	return (
		<div className="space-y-6">
			<div className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex items-center gap-2.5 min-w-0">
						<h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
							Ուսանողների Ցանկ
						</h2>
						<span className="grid min-w-[26px] shrink-0 place-items-center rounded-full bg-primary px-2 py-0.5 text-xs font-black text-white shadow-xs">
							{students.length}
						</span>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							disabled={bulkToggling || students.length === 0}
							onClick={() => handleBulkToggle(!allActive)}
							className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
								allActive
									? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-400"
									: "border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-400"
							}`}
						>
							{bulkToggling ? (
								<Loader2 className="size-3.5 animate-spin" />
							) : (
								<Power className="size-3.5" />
							)}
							<span>{allActive ? "Անջատել Բոլորը" : "Միացնել Բոլորը"}</span>
						</button>

						<button
							type="button"
							onClick={() => void reload()}
							title="Թարմացնել"
							aria-label="Թարմացնել"
							className="grid size-9 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-700 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
						>
							<RotateCcw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
						</button>
					</div>
				</div>

				<div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/60 md:flex-row md:items-center">
					<SearchInput
						value={search}
						onChange={(v) => {
							setSearch(v);
							setCurrentPage(1);
						}}
						placeholder="Որոնել ուսանողին..."
						className="w-full md:flex-1"
						inputClassName="h-10 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 pl-10 pr-4 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
					/>

					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:flex md:shrink-0 md:items-center">
						{studentGroups.length > 0 && (
							<CustomSelect
								variant="field"
								className="w-full md:w-48"
								buttonClassName="h-10 py-0 text-xs font-semibold bg-slate-50/70 dark:bg-slate-900"
								ariaLabel="Խմբի ընտրություն"
								value={selectedGroupId}
								onChange={(val) => {
									setSelectedGroupId(val);
									setCurrentPage(1);
								}}
								options={[
									{ value: "all", label: "Բոլոր Խմբերը" },
									...studentGroups.map((group) => ({
										value: String(group.id),
										label: group.title,
									})),
								]}
							/>
						)}

						<CustomSelect
							variant="field"
							className="w-full md:w-40"
							buttonClassName="h-10 py-0 text-xs font-semibold bg-slate-50/70 dark:bg-slate-900"
							ariaLabel="Կարգավիճակի ֆիլտր"
							value={selectedStatus}
							onChange={(val) => {
								setSelectedStatus(val);
								setCurrentPage(1);
							}}
							options={[
								{ value: "all", label: "Բոլորը" },
								{ value: "improving", label: "Աճող" },
								{ value: "risk", label: "Ռիսկային" },
								{ value: "stagnant", label: "Կայուն" },
							]}
						/>
					</div>
				</div>
			</div>

			{selectedGroup && (
				<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/40 dark:bg-blue-950/30">
					<div className="flex items-center gap-2.5">
						<div className="grid size-8 place-items-center rounded-xl bg-blue-600 text-white shadow-xs">
							<Users className="size-4" />
						</div>
						<div>
							<h4 className="text-xs font-black text-blue-950 dark:text-blue-200">
								Ընտրված խումբ՝ {selectedGroup.title}
							</h4>
							<p className="text-[11px] font-semibold text-blue-700/80 dark:text-blue-300">
								Խմբի {students.length} ուսանողների առաջադիմություն
							</p>
						</div>
					</div>

					<div className="flex items-center gap-2">
						<button
							type="button"
							disabled={bulkToggling}
							onClick={() => handleBulkToggle(true, String(selectedGroup.id))}
							className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50 transition-colors"
						>
							Միացնել խմբի ուսանողներին
						</button>
						<button
							type="button"
							disabled={bulkToggling}
							onClick={() => handleBulkToggle(false, String(selectedGroup.id))}
							className="rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-50 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300"
						>
							Անջատել խմբի ուսանողներին
						</button>
					</div>
				</div>
			)}

			{summary && (
				<StudentAnalyticsSummaryCards
					summary={summary}
					title={
						selectedGroup
							? `«${selectedGroup.title}» Խմբի առաջընթացի ամփոփում`
							: "ԱՌԱՋԸՆԹԱՑԻ ԱՄՓՈՓՈՒՄ"
					}
				/>
			)}

			<div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
				{loading ? (
					<div className="flex flex-col items-center justify-center py-24 text-slate-400">
						<Loader2 className="size-8 animate-spin text-accent" />
						<p className="mt-3 text-xs font-bold">Բեռնվում է ուսանողների անալիտիկան...</p>
					</div>
				) : paginatedStudents.length === 0 ? (
					<div className="py-20 text-center">
						<Users className="mx-auto size-10 text-slate-300 dark:text-slate-600" />
						<p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-300">
							Ուսանողներ չեն գտնվել
						</p>
						<p className="mt-1 text-xs font-semibold text-slate-400">
							Փորձեք փոխել որոնման կամ ֆիլտրի պարամետրերը։
						</p>
					</div>
				) : (
					<div className="overflow-x-auto no-scrollbar">
						<table className="w-full text-left">
							<thead>
								<tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-800/30">
									<th className="py-4 pl-6 pr-4">ՈՒՍԱՆՈՂ</th>
									<th className="py-4 px-4">ՓՈՐՁԵՐ</th>
									<th className="py-4 px-4">ՎԵՐՋԻՆ ՄԻԱՎՈՐ</th>
									<th className="py-4 px-4">ԱՃԻ ԴԻՆԱՄԻԿԱ</th>
									<th className="py-4 px-4">ԿԱՐԳԱՎԻՃԱԿ</th>
									<th className="py-4 px-4">ԱՆԱԼԻՏԻԿԱ</th>
									<th className="py-4 pr-6 pl-4 text-right">ԳՈՐԾՈՂՈՒԹՅՈՒՆ</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
								{paginatedStudents.map((student) => (
									<StudentAnalyticsTableRow
										key={student.id}
										student={student}
										isExpanded={expandedStudentId === student.id}
										isToggling={togglingIds.has(student.id)}
										onToggleExpand={toggleExpand}
										onToggleAnalytics={handleToggleOne}
									/>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>

			{totalPages > 1 && (
				<Pagination
					currentPage={currentPage}
					totalPages={totalPages}
					onPageChange={setCurrentPage}
					itemsPerPage={itemsPerPage}
					onItemsPerPageChange={(size) => {
						setItemsPerPage(size);
						setCurrentPage(1);
					}}
				/>
			)}
		</div>
	);
}
