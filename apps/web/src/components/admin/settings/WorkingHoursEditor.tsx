import { Clock, Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import { Input } from "@/components/ui/input";
import {
	formatWorkingHours,
	WEEKDAYS,
	type Weekday,
	type WorkingHoursRule,
} from "@/lib/working-hours";

const MAX_WORKING_HOURS_RULES = 14;
const MAX_HOURS_TEXT_LENGTH = 60;

const toggleDay = (days: Weekday[], day: Weekday): Weekday[] =>
	days.includes(day) ? days.filter((d) => d !== day) : [...days, day];

export function WorkingHoursEditor({
	value,
	onChange,
	containerClassName = "",
}: {
	value: WorkingHoursRule[];
	onChange: (value: WorkingHoursRule[]) => void;
	containerClassName?: string;
}) {
	const fieldId = useId();

	const updateRule = (index: number, next: WorkingHoursRule) =>
		onChange(value.map((rule, i) => (i === index ? next : rule)));
	const addRule = () => {
		if (value.length >= MAX_WORKING_HOURS_RULES) return;
		onChange([...value, { days: [], hours: "" }]);
	};
	const removeRule = (index: number) => onChange(value.filter((_, i) => i !== index));

	const summary = formatWorkingHours(value);

	return (
		<div className={`space-y-2 ${containerClassName}`}>
			<p className="ml-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
				Աշխատանքային Ժամեր
			</p>

			<div className="space-y-3">
				{value.map((rule, index) => {
					const ruleId = `${fieldId}-${index}`;
					return (
						<div
							key={index}
							className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/50"
						>
							<div className="flex flex-wrap gap-2">
								{WEEKDAYS.map((day) => {
									const active = rule.days.includes(day.value);
									return (
										<label
											key={day.value}
											className={`cursor-pointer select-none rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
												active
													? "border-accent bg-accent/10 text-accent"
													: "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"
											}`}
										>
											<input
												type="checkbox"
												className="sr-only"
												checked={active}
												onChange={() =>
													updateRule(index, { ...rule, days: toggleDay(rule.days, day.value) })
												}
											/>
											{day.label}
										</label>
									);
								})}
							</div>

							<div className="mt-3 flex items-center gap-3">
								<div className="relative flex flex-1 items-center">
									<Clock className="absolute left-4 size-5 text-slate-400" />
									<Input
										id={ruleId}
										type="text"
										maxLength={MAX_HOURS_TEXT_LENGTH}
										value={rule.hours}
										placeholder="10:00-20:00 կամ Փակ"
										onChange={(e) => updateRule(index, { ...rule, hours: e.target.value })}
										className="pl-12"
									/>
								</div>
								<button
									type="button"
									onClick={() => removeRule(index)}
									aria-label="Ջնջել կանոնը"
									className="shrink-0 rounded-xl border border-slate-200 p-3 text-slate-400 transition-colors hover:border-red-300 hover:text-red-500 dark:border-slate-700"
								>
									<Trash2 className="size-4" />
								</button>
							</div>
						</div>
					);
				})}

				<button
					type="button"
					onClick={addRule}
					disabled={value.length >= MAX_WORKING_HOURS_RULES}
					className="flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
				>
					<Plus className="size-4" />
					Ավելացնել կանոն
				</button>
			</div>

			<p className="ml-1 text-xs text-slate-400">
				{summary ? `Կայքում կցուցադրվի՝ ${summary}` : "Ընտրեք օրերը և գրեք ժամերը։"}
			</p>
		</div>
	);
}
