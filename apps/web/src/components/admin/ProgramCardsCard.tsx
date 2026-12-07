import { BookOpen, Edit2, Plus, Trash2, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { CustomSelect } from "@/components/ui/custom-select";
import { useProgramCardManager } from "@/hooks/use-program-card-manager";
import type { ProgramCardItem } from "@/lib/api/types";
import { AdminCard } from "./AdminCard";
import { PlainField } from "./AdminFields";

const ICON_OPTIONS = [
	{ value: "monitor", label: "Տեսություն (մոնիտոր)" },
	{ value: "zap", label: "Ընդհանուր (կայծակ)" },
	{ value: "car", label: "Պրակտիկա (մեքենա)" },
];

export function ProgramCardsCard({
	programCards,
	onChange,
}: {
	programCards: ProgramCardItem[];
	onChange: Dispatch<SetStateAction<ProgramCardItem[]>>;
}) {
	const {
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
	} = useProgramCardManager({ onChange });

	return (
		<AdminCard
			icon={BookOpen}
			iconClassName="bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/30"
			stripClassName="bg-gradient-to-r from-sky-500 to-blue-500 opacity-5"
			title="Ուսումնական ծրագրի քարտեր"
			description="Կառավարեք գլխավոր էջի «Ուսումնական ծրագիր» բաժնի քարտերը՝ վերնագիր, արժեք, միավոր, գրաֆիկ և նշում:"
			headerAction={
				<button
					type="button"
					onClick={openAddForm}
					className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[image:var(--gradient-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-accent/25 hover:brightness-110"
				>
					<Plus className="size-4 shrink-0" />
					Ավելացնել քարտ
				</button>
			}
		>
			<div className="space-y-4">
				{(adding || editingId !== null) && (
					<div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-900/40">
						<div className="mb-4 flex items-center justify-between">
							<h3 className="font-extrabold text-slate-900 dark:text-white">
								{adding ? "Նոր քարտ" : "Խմբագրել քարտը"}
							</h3>
							<button
								type="button"
								onClick={closeForm}
								disabled={saving}
								aria-label="Փակել"
								className="rounded-lg border p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-slate-800"
							>
								<X className="size-4" />
							</button>
						</div>
						<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
							<div className="space-y-1.5">
								<span className="text-xs font-bold text-slate-600 dark:text-slate-300">
									Պատկերանշան
								</span>
								<CustomSelect
									variant="field"
									ariaLabel="Պատկերանշան"
									value={form.icon}
									onChange={(icon) => setForm({ ...form, icon })}
									options={ICON_OPTIONS}
								/>
							</div>
							<PlainField
								label="Վերնագիր"
								placeholder="Օր.՝ Տեսություն"
								value={form.label}
								onChange={(e) => setForm({ ...form, label: e.target.value })}
							/>
							<PlainField
								label="Արժեք"
								placeholder="Օր.՝ 30"
								value={form.value}
								onChange={(e) => setForm({ ...form, value: e.target.value })}
							/>
							<PlainField
								label="Միավոր"
								placeholder="Օր.՝ ժ"
								value={form.unit}
								onChange={(e) => setForm({ ...form, unit: e.target.value })}
							/>
							<PlainField
								label="Գրաֆիկ"
								containerClassName="md:col-span-2"
								placeholder="Օր.՝ Շաբաթական 3 անգամ · 2 ժամ"
								value={form.schedule}
								onChange={(e) => setForm({ ...form, schedule: e.target.value })}
							/>
							<PlainField
								label="Նշում"
								containerClassName="md:col-span-2"
								placeholder="Օր.՝ Խմբային և առցանց քննարկումներ"
								value={form.note}
								onChange={(e) => setForm({ ...form, note: e.target.value })}
							/>
						</div>
						<div className="mt-4 flex justify-end">
							<button
								type="button"
								onClick={editingId !== null ? () => handleUpdate(editingId) : handleCreate}
								disabled={saving}
								className="flex items-center gap-2 rounded-xl bg-[image:var(--gradient-accent)] px-5 py-2 text-xs font-bold text-white shadow-md shadow-accent/25 hover:brightness-110 disabled:opacity-70"
							>
								Պահպանել
							</button>
						</div>
					</div>
				)}

				{programCards.length === 0 ? (
					<div className="rounded-2xl border border-slate-200/80 bg-white py-12 text-center dark:border-slate-800 dark:bg-slate-900/60">
						<p className="text-sm font-medium text-slate-500">Քարտեր դեռ չկան:</p>
					</div>
				) : (
					programCards.map((card) => (
						<div
							key={card.id}
							className={`rounded-2xl border bg-white p-4 dark:bg-slate-900/60 ${
								editingId === card.id
									? "border-accent shadow-sm"
									: "border-slate-200/80 dark:border-slate-800"
							}`}
						>
							<div className="flex items-start justify-between gap-4">
								<div className="flex-1">
									<div className="mb-1 flex items-center gap-2">
										<span className="text-sm font-bold text-slate-900 dark:text-white">
											{card.label}
										</span>
										<span className="text-xs font-semibold text-slate-500">
											{card.value}
											{card.unit ? ` ${card.unit}` : ""}
										</span>
									</div>
									<p className="text-xs font-medium text-slate-600 dark:text-slate-400">
										Գրաֆիկ՝ {card.schedule}
									</p>
									<p className="mt-1 text-xs text-slate-500">{card.note}</p>
								</div>
								<div className="flex items-center gap-1.5 shrink-0">
									<button
										type="button"
										onClick={() => startEdit(card)}
										disabled={saving}
										title="Խմբագրել"
										aria-label="Խմբագրել քարտը"
										className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300"
									>
										<Edit2 className="size-3.5" />
									</button>
									<button
										type="button"
										onClick={() => handleDelete(card.id)}
										disabled={saving}
										title="Ջնջել"
										aria-label="Ջնջել քարտը"
										className="grid size-8 place-items-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 disabled:opacity-50 dark:bg-rose-950/40 dark:text-rose-400"
									>
										<Trash2 className="size-3.5" />
									</button>
								</div>
							</div>
						</div>
					))
				)}
			</div>
		</AdminCard>
	);
}
