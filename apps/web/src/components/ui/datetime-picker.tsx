import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

interface DateTimePickerProps {
	value?: string;
	onChange: (value: string) => void;
	placeholder?: string;
	align?: "start" | "center" | "end";
}

export function DateTimePicker({
	value,
	onChange,
	placeholder = "Ընտրել",
	align = "start",
}: DateTimePickerProps) {
	const [open, setOpen] = React.useState(false);
	const rootRef = React.useRef<HTMLDivElement>(null);
	const [date, setDate] = React.useState<Date | undefined>(value ? new Date(value) : undefined);
	const [time, setTime] = React.useState<string>(
		value ? format(new Date(value), "HH:mm") : "12:00",
	);

	React.useEffect(() => {
		if (!value) {
			setDate(undefined);
			return;
		}
		const parsed = new Date(value);
		if (!Number.isNaN(parsed.getTime())) {
			setDate(parsed);
			setTime(format(parsed, "HH:mm"));
		}
	}, [value]);

	React.useEffect(() => {
		if (!open) return;
		const onPointerDown = (e: PointerEvent) => {
			if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
				setOpen(false);
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};
		document.addEventListener("pointerdown", onPointerDown, true);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown, true);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	const updateDateTime = (d: Date, t: string) => {
		const [hours, minutes] = t.split(":").map(Number);
		const updated = new Date(d);
		updated.setHours(hours || 0);
		updated.setMinutes(minutes || 0);

		const year = updated.getFullYear();
		const month = String(updated.getMonth() + 1).padStart(2, "0");
		const day = String(updated.getDate()).padStart(2, "0");
		const formattedTime = `${String(hours || 0).padStart(2, "0")}:${String(minutes || 0).padStart(2, "0")}`;

		onChange(`${year}-${month}-${day}T${formattedTime}`);
	};

	const handleDateSelect = (selectedDate: Date | undefined) => {
		if (!selectedDate) {
			setDate(undefined);
			onChange("");
			return;
		}
		setDate(selectedDate);
		updateDateTime(selectedDate, time);
	};

	const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newTime = e.target.value;
		setTime(newTime);
		if (date) {
			updateDateTime(date, newTime);
		}
	};

	const handleClear = () => {
		setDate(undefined);
		onChange("");
		setOpen(false);
	};

	const alignClass =
		align === "end" ? "right-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "left-0";

	return (
		<div ref={rootRef} className="relative">
			<button
				type="button"
				aria-expanded={open}
				onClick={() => setOpen((prev) => !prev)}
				className={cn(
					"inline-flex h-9 w-full cursor-pointer items-center justify-start gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 text-left text-xs font-medium text-slate-800 transition-colors hover:border-primary/50 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800/70",
					open && "border-primary/60 ring-2 ring-primary/15",
					!date && "text-slate-400 dark:text-slate-500",
				)}
			>
				<CalendarIcon className="size-3.5 shrink-0 text-slate-400" />
				<span className="truncate">
					{date ? `${format(date, "dd.MM.yy")} ${time}` : placeholder}
				</span>
			</button>
			{open && (
				<div
					className={cn(
						"absolute top-full z-50 mt-1.5 rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/10 animate-in fade-in zoom-in-95 duration-100 dark:border-slate-800 dark:bg-slate-950",
						alignClass,
					)}
				>
					<Calendar mode="single" selected={date} onSelect={handleDateSelect} />
					<div className="flex items-center gap-2 border-t border-slate-100 px-3 py-2.5 dark:border-slate-800">
						<Clock className="size-3.5 shrink-0 text-slate-400" />
						<input
							type="time"
							value={time}
							onChange={handleTimeChange}
							aria-label="Ժամ"
							className="h-8 flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-2 text-xs font-semibold text-slate-700 outline-none focus:border-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
						/>
						{date && (
							<button
								type="button"
								onClick={handleClear}
								aria-label="Մաքրել"
								className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
							>
								<X className="size-3.5" />
							</button>
						)}
					</div>
				</div>
			)}
		</div>
	);
}
