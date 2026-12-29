import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CheckCircle2, Timer, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { formatProfileDate, type ProfileResult } from "@/lib/api/profile";
import { formatTimeSpent } from "@/lib/quiz";

const PAGE_SIZE_OPTIONS = [12, 24, 50];

export function TestsTabHistoryTable({ testResults }: { testResults: ProfileResult[] }) {
	const [page, setPage] = useState(1);
	const [perPage, setPerPage] = useState(12);
	const totalPages = Math.max(1, Math.ceil(testResults.length / perPage));
	const safePage = Math.min(page, totalPages);
	const pageItems = useMemo(
		() => testResults.slice((safePage - 1) * perPage, safePage * perPage),
		[testResults, safePage, perPage],
	);

	return (
		<div>
			<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
				<div>
					<h3 className="text-lg font-black text-slate-900">Թեստերի պատմություն</h3>
					<p className="text-xs text-slate-500 font-medium">
						Յուրաքանչյուր քննական թեստի վերջին արդյունքը և փորձերի քանակը
					</p>
				</div>
				<Link
					to="/tests"
					className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline cursor-pointer"
				>
					<span>Բոլոր թեստերը</span>
					<ArrowUpRight className="size-3.5" />
				</Link>
			</div>

			<div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
				<div className="overflow-x-auto">
					<table className="w-full text-left text-sm">
						<thead>
							<tr className="border-b border-slate-100 bg-slate-50/70">
								<th className="px-6 py-3.5 text-xs font-bold text-slate-500">Թեստ</th>
								<th className="px-6 py-3.5 text-xs font-bold text-slate-500">Արդյունք</th>
								<th className="px-6 py-3.5 text-xs font-bold text-slate-500">Ճիշտ / Սխալ</th>
								<th className="px-6 py-3.5 text-xs font-bold text-slate-500">Կարգավիճակ</th>
								<th className="px-6 py-3.5 text-xs font-bold text-slate-500">Տևողություն</th>
								<th className="px-6 py-3.5 text-xs font-bold text-slate-500">Ամսաթիվ</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100">
							{testResults.length === 0 && (
								<tr>
									<td
										colSpan={6}
										className="px-6 py-12 text-center text-sm font-semibold text-slate-500"
									>
										Դեռ հանձնած թեստ չկա։{" "}
										<Link to="/tests" className="text-blue-600 font-bold hover:underline">
											Սկսել առաջին թեստը
										</Link>
									</td>
								</tr>
							)}
							{pageItems.map((r) => (
								<tr key={r.id} className="transition-colors hover:bg-slate-50/50">
									<td className="px-6 py-4 font-bold text-slate-900">
										{r.testNumber != null && (
											<span className="mr-2 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-black text-blue-600">
												№ {r.testNumber}
											</span>
										)}
										<Link
											to="/tests/$testId"
											params={{ testId: String(r.testId) }}
											className="hover:text-blue-600 transition-colors"
										>
											{r.testTitle}
										</Link>
										{(r.attempts ?? 1) > 1 && (
											<span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
												{r.attempts} փորձ
											</span>
										)}
									</td>
									<td className="px-6 py-4">
										<span
											className={`font-black text-sm ${
												r.status === "passed" ? "text-emerald-600" : "text-rose-600"
											}`}
										>
											{r.score}%
										</span>
									</td>
									<td className="px-6 py-4 text-slate-600 font-semibold">
										<span className="text-emerald-600 font-bold">{r.correctCount}</span>
										<span className="mx-1 text-slate-300">/</span>
										<span className="text-rose-600 font-bold">{r.wrongCount}</span>
									</td>
									<td className="px-6 py-4">
										<Badge
											variant={r.status === "passed" ? "completed" : "destructive"}
											icon={
												r.status === "passed" ? (
													<CheckCircle2 className="size-3.5" />
												) : (
													<XCircle className="size-3.5" />
												)
											}
										>
											{r.status === "passed" ? "Հանձնված" : "Չհանձնված"}
										</Badge>
									</td>
									<td className="px-6 py-4 text-slate-500 font-medium text-xs">
										<span className="inline-flex items-center gap-1">
											<Timer className="size-3.5 text-slate-400" />
											{r.timeSpent != null ? formatTimeSpent(r.timeSpent) : "—"}
										</span>
									</td>
									<td className="px-6 py-4 text-slate-400 font-medium text-xs">
										{formatProfileDate(r.createdAt)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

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
			/>
		</div>
	);
}
