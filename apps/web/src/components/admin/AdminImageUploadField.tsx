import { Image as ImageIcon, Trash2, Upload, X } from "lucide-react";
import { type ChangeEvent, useRef } from "react";
import { toast } from "sonner";
import { useObjectUrl } from "@/hooks/use-object-url";
import { validateImageFile } from "@/lib/file-validation";
import { checkImageDimensions, type ImageSlot } from "@/lib/image-rules";
import { safeImageSrc } from "@/lib/safe-url";
import { PlainField } from "./AdminFields";

export interface AdminImageUploadFieldProps {
	label: string;
	file: File | null;
	onFileSelect: (file: File | null) => void;
	existingPreviewUrl: string | null;
	hasExisting?: boolean;
	maxMb?: number;
	dimensionSlot?: ImageSlot;
	previewBoxClassName?: string;
	imageClassName?: string;
	chooseLabel?: string;
	changeLabel?: string;
	removeLabel?: string;
	saving?: boolean;
	onDeleteExisting?: () => void;
	urlValue?: string;
	onUrlChange?: (value: string) => void;
	urlLabel?: string;
	urlPlaceholder?: string;
	urlOverrideHint?: string;
}

export function AdminImageUploadField({
	label,
	file,
	onFileSelect,
	existingPreviewUrl,
	hasExisting = Boolean(existingPreviewUrl),
	maxMb = 25,
	dimensionSlot,
	previewBoxClassName = "size-24",
	imageClassName = "size-full object-cover",
	chooseLabel = "Ընտրել նկար",
	changeLabel = "Փոխել նկարը",
	removeLabel = "Հեռացնել նկարը",
	saving = false,
	onDeleteExisting,
	urlValue,
	onUrlChange,
	urlLabel = "Կամ նկարի հղում (URL)",
	urlPlaceholder = "https://example.com/image.jpg",
	urlOverrideHint = "Վերբեռնված նկարը կօգտագործվի URL-ի փոխարեն:",
}: AdminImageUploadFieldProps) {
	const fileRef = useRef<HTMLInputElement>(null);
	const previewUrl = useObjectUrl(file);
	const currentImage = safeImageSrc(
		(previewUrl ?? (file ? null : existingPreviewUrl)) || undefined,
		{ allowBlob: true },
	);

	const handleInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
		const picked = e.target.files?.[0] ?? null;
		if (!picked) {
			onFileSelect(null);
			return;
		}
		const validation = validateImageFile(picked, maxMb);
		if (!validation.ok) {
			toast.error(validation.error);
			e.target.value = "";
			return;
		}
		if (dimensionSlot) {
			try {
				const check = await checkImageDimensions(picked, dimensionSlot);
				if (!check.ok) {
					toast.warning(check.message);
				}
			} catch {
				toast.error("Նկարը հնարավոր չէ կարդալ");
				e.target.value = "";
				return;
			}
		}
		onFileSelect(picked);
	};

	const clearFile = () => {
		onFileSelect(null);
		if (fileRef.current) fileRef.current.value = "";
	};

	return (
		<div>
			<span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
				{label}
			</span>
			<div className="mt-2 flex flex-wrap items-center gap-4">
				<div
					className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800 ${previewBoxClassName}`}
				>
					{currentImage ? (
						<img src={currentImage} alt="" className={imageClassName} />
					) : (
						<ImageIcon className="size-8 text-slate-400" />
					)}
				</div>
				<div className="flex flex-col gap-2">
					<input
						ref={fileRef}
						type="file"
						accept="image/jpeg,image/png,image/gif,image/webp"
						onChange={handleInputChange}
						className="hidden"
					/>
					<button
						type="button"
						onClick={() => fileRef.current?.click()}
						className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
					>
						<Upload className="size-4" />
						{file ? changeLabel : chooseLabel}
					</button>
					{onDeleteExisting && (file || hasExisting) && (
						<button
							type="button"
							onClick={file ? clearFile : onDeleteExisting}
							disabled={saving}
							className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50"
						>
							<Trash2 className="size-3.5" />
							{removeLabel}
						</button>
					)}
					{file && (
						<button
							type="button"
							onClick={clearFile}
							className={`flex items-center gap-1.5 text-xs font-semibold hover:underline ${
								onDeleteExisting ? "text-slate-500" : "text-rose-600"
							}`}
						>
							{onDeleteExisting && <X className="size-3.5" />}
							{onDeleteExisting ? "Չեղարկել ընտրվածը" : "Հեռացնել ընտրվածը"}
						</button>
					)}
				</div>
			</div>
			{onUrlChange && (
				<div className="mt-3">
					<PlainField
						label={urlLabel}
						placeholder={urlPlaceholder}
						value={urlValue ?? ""}
						onChange={(e) => onUrlChange(e.target.value)}
						disabled={Boolean(file)}
					/>
					{file && <p className="mt-1 text-xs text-slate-500">{urlOverrideHint}</p>}
				</div>
			)}
		</div>
	);
}
