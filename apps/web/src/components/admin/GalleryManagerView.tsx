import { Image as ImageIcon, Images, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { useGalleryManager } from "@/hooks/use-gallery-manager";
import type { GalleryItem } from "@/lib/api/types";
import { getGalleryImageUrl, pickGalleryImage } from "@/lib/media";
import { AdminCard } from "./AdminCard";
import { PlainField, TextAreaField } from "./AdminFields";
import { AdminImageUploadField } from "./AdminImageUploadField";

const MAX_IMAGE_MB = 25;

export function GalleryManagerView({
	galleries,
	onChange,
}: {
	galleries: GalleryItem[];
	onChange: Dispatch<SetStateAction<GalleryItem[]>>;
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
	} = useGalleryManager({ onChange });

	const editingItem = editingId !== null ? galleries.find((g) => g.id === editingId) : undefined;
	const existingImage = getGalleryImageUrl(pickGalleryImage(editingItem?.files));

	return (
		<AdminCard
			icon={Images}
			iconClassName="bg-gradient-to-br from-sky-400 to-indigo-600 shadow-lg shadow-sky-500/30"
			stripClassName="bg-gradient-to-r from-sky-500 to-indigo-500 opacity-5"
			title="Պատկերասրահ"
			description="Կառավարեք կայքի պատկերասրահը՝ ավելացրեք նկարներ վերնագրով և նկարագրությամբ։"
			headerAction={
				<button
					type="button"
					onClick={openAddForm}
					className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[image:var(--gradient-accent)] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-accent/25 hover:brightness-110"
				>
					<Plus className="size-4 shrink-0" />
					Ավելացնել նկար
				</button>
			}
		>
			<div className="space-y-4">
				{(adding || editingId !== null) && (
					<div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-900/40">
						<div className="mb-4 flex items-center justify-between">
							<h3 className="font-extrabold text-slate-900 dark:text-white">
								{adding ? "Նոր նկար" : "Խմբագրել նյութը"}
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
							<PlainField
								label="Վերնագիր"
								containerClassName="md:col-span-2"
								value={form.title}
								onChange={(e) => setForm({ ...form, title: e.target.value })}
							/>
							<TextAreaField
								label="Նկարագրություն"
								containerClassName="md:col-span-2"
								rows={3}
								value={form.text}
								onChange={(e) => setForm({ ...form, text: e.target.value })}
							/>
							<div className="md:col-span-2">
								<AdminImageUploadField
									label={`Նկար (առավելագույնը ${MAX_IMAGE_MB}ՄԲ)`}
									file={form.image}
									onFileSelect={(image) => setForm((prev) => ({ ...prev, image }))}
									existingPreviewUrl={existingImage}
									maxMb={MAX_IMAGE_MB}
									previewBoxClassName="size-24"
								/>
							</div>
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

				{galleries.length === 0 ? (
					<div className="rounded-2xl border border-slate-200/80 bg-white py-12 text-center dark:border-slate-800 dark:bg-slate-900/60">
						<p className="text-sm font-medium text-slate-500">Պատկերասրահը դատարկ է:</p>
					</div>
				) : (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{galleries.map((item) => {
							const img = getGalleryImageUrl(pickGalleryImage(item.files));
							return (
								<div
									key={item.id}
									className={`overflow-hidden rounded-2xl border bg-white dark:bg-slate-900/60 ${
										editingId === item.id
											? "border-accent shadow-sm"
											: "border-slate-200/80 dark:border-slate-800"
									}`}
								>
									<div className="aspect-video w-full bg-slate-100 dark:bg-slate-800">
										{img ? (
											<img src={img} alt={item.title} className="size-full object-cover" />
										) : (
											<div className="grid size-full place-items-center">
												<ImageIcon className="size-8 text-slate-400" />
											</div>
										)}
									</div>
									<div className="flex items-start justify-between gap-3 p-4">
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-bold text-slate-900 dark:text-white">
												{item.title}
											</p>
											{item.text && (
												<p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.text}</p>
											)}
										</div>
										<div className="flex shrink-0 items-center gap-1.5">
											<button
												type="button"
												onClick={() => startEdit(item)}
												disabled={saving}
												title="Խմբագրել"
												aria-label="Խմբագրել նյութը"
												className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300"
											>
												<Pencil className="size-3.5" />
											</button>
											<button
												type="button"
												onClick={() => handleDelete(item.id)}
												disabled={saving}
												title="Ջնջել"
												aria-label="Ջնջել նյութը"
												className="grid size-8 place-items-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 disabled:opacity-50 dark:bg-rose-950/40 dark:text-rose-400"
											>
												<Trash2 className="size-3.5" />
											</button>
										</div>
									</div>
								</div>
							);
						})}
					</div>
				)}
			</div>
		</AdminCard>
	);
}
