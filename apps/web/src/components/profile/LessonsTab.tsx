import { Link } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Clock, Layers } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import type { ProfileProgressGroup } from "@/lib/api/profile";
import { formatProfileDate } from "@/lib/api/profile";
import { toPercent } from "@/lib/utils";

const DEFAULT_PAGE_SIZE = 4;
const PAGE_SIZE_OPTIONS = [DEFAULT_PAGE_SIZE, 6, 12, 24];

function formatGroupLabel(group: ProfileProgressGroup): string {
	return group.number != null && group.number > 0 ? `${group.title} ${group.number}` : group.title;
}

/** Timeline driven by real per-topic progress from /profile/progress. */
export function LessonsTab({ groups }: { groups: ProfileProgressGroup[] }) {
	const [page, setPage] = useState(1);
	const [perPage, setPerPage] = useState(DEFAULT_PAGE_SIZE);
	const totalPages = Math.max(1, Math.ceil(groups.length / perPage));
	const safePage = Math.min(page, totalPages);
	const pageItems = useMemo(
		() => groups.slice((safePage - 1) * perPage, safePage * perPage),
		[groups, safePage, perPage],
	);

	return (
		<div className="animate-in fade-in slide-in-from-bottom-3 duration-500 space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h3 className="text-lg font-black text-slate-900">Խմբերի ընթացք</h3>
					<p className="text-xs text-slate-500 font-medium">
						Ըստ խմբերի՝ ձեր լուծած հարցերի ընթացքը և վերջին ակտիվությունը
					</p>
				</div>
				{totalPages > 1 && (
					<div className="flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2 py-1">
						<button
							type="button"
							onClick={() => setPage(Math.max(1, safePage - 1))}
							disabled={safePage === 1}
							aria-label="Նախորդ էջ"
							className="grid size-7 place-items-center rounded-full text-slate-600 transition-colors hover:bg-white hover:shadow-xs disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
						>
							<ChevronLeft className="size-4" />
						</button>
						<span className="px-1.5 text-xs font-extrabold text-slate-700 tabular-nums">
							Էջ {safePage} / {totalPages}
						</span>
						<button
							type="button"
							onClick={() => setPage(Math.min(totalPages, safePage + 1))}
							disabled={safePage === totalPages}
							aria-label="Հաջորդ էջ"
							className="grid size-7 place-items-center rounded-full text-slate-600 transition-colors hover:bg-white hover:shadow-xs disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
						>
							<ChevronRight className="size-4" />
						</button>
					</div>
				)}
			</div>

			{groups.length === 0 ? (
				<div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
					<Layers className="mx-auto size-8 text-slate-300" />
					<p className="mt-3 text-sm font-bold text-slate-700">Դեռ խմբեր հասանելի չեն</p>
					<p className="mt-1 text-xs font-medium text-slate-500">
						Հենց ուսուցիչը խմբեր ավելացնի, դրանք կերևան այստեղ։
					</p>
				</div>
			) : (
				<div className="relative space-y-0 pl-2">
					{pageItems.map((group, i) => {
						const isCompleted =
							typeof group.isCompleted === "boolean"
								? group.isCompleted
								: group.totalQuestions > 0 && group.answeredCount >= group.totalQuestions;
						const total = group.totalQuestions > 0 ? group.totalQuestions : 0;
						const rawPct = total > 0 ? toPercent(group.answeredCount, total) : 0;
						const pct = isCompleted ? 100 : Math.min(99, rawPct);
						const groupLabel = formatGroupLabel(group);
						const groupText = group.text?.trim() || "";
						return (
							<div key={group.groupId} className="group relative flex gap-5 pb-6">
								{i < pageItems.length - 1 && (
									<div className="absolute left-[20px] top-12 bottom-0 w-0.5 bg-slate-200" />
								)}
								<div
									className={`relative z-10 mt-1.5 grid size-10 shrink-0 place-items-center rounded-full border-4 border-white shadow-md transition-transform group-hover:scale-110 ${
										isCompleted
											? "bg-emerald-500 text-white"
											: "bg-blue-600 text-white ring-4 ring-blue-100"
									}`}
								>
									{isCompleted ? (
										<CheckCircle2 className="size-4.5" />
									) : (
										<Clock className="size-4.5" />
									)}
								</div>

								<div
									className={`flex-1 rounded-2xl border p-5 transition-all ${
										isCompleted
											? "border-slate-200/80 bg-white hover:border-slate-300 shadow-xs"
											: "border-blue-200 bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/30 shadow-md shadow-blue-500/5"
									}`}
								>
									<div className="flex flex-wrap items-center justify-between gap-2 mb-2">
										<div className="flex flex-wrap items-center gap-2">
											<Badge variant={isCompleted ? "completed" : "gradient"} size="sm">
												{isCompleted ? "Ավարտված" : group.hasProgress ? "Ընթացքի մեջ" : "Չսկսված"}
											</Badge>
											{groupText && (
												<span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-extrabold text-slate-700">
													{groupLabel}
												</span>
											)}
											<span className="text-xs font-bold text-slate-500 flex items-center gap-1">
												<BookOpen className="size-3.5" />
												{group.answeredCount} / {total} հարց
											</span>
										</div>
										<span className="text-xs font-black text-blue-600">{pct}%</span>
									</div>

									<h4 className="text-sm sm:text-base font-black text-slate-900">
										{groupText || groupLabel}
									</h4>

									<div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
										<div
											className={`h-full rounded-full transition-all duration-500 ${
												isCompleted ? "bg-emerald-500" : "bg-blue-600"
											}`}
											style={{ width: `${pct}%` }}
										/>
									</div>

									<div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs gap-2">
										<span className="text-slate-500 font-semibold">
											Վերջին ակտիվություն՝{" "}
											<span className="text-slate-900 font-bold">
												{formatProfileDate(group.updatedAt)}
											</span>
										</span>
										<Button asChild variant="ghost" size="sm">
											<Link to="/groups/$groupId" params={{ groupId: String(group.groupId) }}>
												Շարունակել
											</Link>
										</Button>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			)}

			<Pagination
				currentPage={safePage}
				totalPages={totalPages}
				onPageChange={setPage}
				itemsPerPage={perPage}
				onItemsPerPageChange={(size) => {
					setPerPage(size);
					setPage(1);
				}}
				itemsPerPageOptions={PAGE_SIZE_OPTIONS}
				showWhenSinglePage={groups.length > DEFAULT_PAGE_SIZE}
			/>
		</div>
	);
}
