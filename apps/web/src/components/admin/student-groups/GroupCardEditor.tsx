import { DateTimePicker } from "@/components/ui/datetime-picker";
import { Input } from "@/components/ui/input";

export function GroupCardEditor({
	isEditingTitle,
	isEditingSchedule,
	form,
	titleError,
	onFormChange,
}: {
	isEditingTitle: boolean;
	isEditingSchedule: boolean;
	form: { title: string; activeFrom: string; activeUntil: string };
	titleError?: string | undefined;
	onFormChange: (field: "title" | "activeFrom" | "activeUntil", value: string) => void;
}) {
	if (isEditingTitle) {
		return (
			<div className="mt-2 space-y-2">
				<Input
					type="text"
					variant={titleError ? "error" : "default"}
					value={form.title}
					onChange={(e) => onFormChange("title", e.target.value)}
					aria-label="Խմբի անվանում"
					aria-invalid={titleError ? true : undefined}
					aria-describedby={titleError ? "group-title-error" : undefined}
					className="font-bold"
					placeholder="Խմբի անվանում"
				/>
				{titleError && (
					<p id="group-title-error" role="alert" className="text-xs font-medium text-red-500">
						{titleError}
					</p>
				)}
			</div>
		);
	}
	if (isEditingSchedule) {
		return (
			<div className="mt-4 space-y-3">
				<div className="grid grid-cols-2 gap-2.5">
					<div className="min-w-0">
						<span className="mb-1 block text-xs font-bold text-slate-500">Սկիզբ</span>
						<DateTimePicker
							value={form.activeFrom}
							onChange={(val) => onFormChange("activeFrom", val)}
							placeholder="Սկիզբ"
							align="start"
						/>
					</div>
					<div className="min-w-0">
						<span className="mb-1 block text-xs font-bold text-slate-500">Ավարտ</span>
						<DateTimePicker
							value={form.activeUntil}
							onChange={(val) => onFormChange("activeUntil", val)}
							placeholder="Ավարտ"
							align="end"
						/>
					</div>
				</div>
				<p className="text-[11px] font-semibold text-slate-400">
					Դատարկ թողնելու դեպքում ժամանակացույց չկա (միշտ ակտիվ է):
				</p>
			</div>
		);
	}
	return null;
}
