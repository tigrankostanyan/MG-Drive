export type WorkingHoursRule = {
	days: Weekday[];
	hours: string;
};

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

const WEEKDAY_ORDER: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const WEEKDAY_LABELS: Record<Weekday, string> = {
	mon: "Երկ",
	tue: "Երք",
	wed: "Չրք",
	thu: "Հնգ",
	fri: "Ուր",
	sat: "Շբթ",
	sun: "Կիր",
};

export const WEEKDAYS: { value: Weekday; label: string }[] = WEEKDAY_ORDER.map((value) => ({
	value,
	label: WEEKDAY_LABELS[value],
}));

const isWeekday = (value: unknown): value is Weekday =>
	typeof value === "string" && value in WEEKDAY_LABELS;

const sortDays = (days: Weekday[]): Weekday[] =>
	[...days].sort((a, b) => WEEKDAY_ORDER.indexOf(a) - WEEKDAY_ORDER.indexOf(b));

/** Contact.workingHours is a JSON column. */
export function normalizeWorkingHours(value: unknown): WorkingHoursRule[] {
	let parsed = value;
	for (let depth = 0; depth < 2 && typeof parsed === "string"; depth += 1) {
		const trimmed = parsed.trim();
		if (!trimmed) return [];
		if (!trimmed.startsWith("[") && !trimmed.startsWith('"')) {
			return [{ days: [], hours: trimmed }];
		}
		try {
			parsed = JSON.parse(trimmed);
		} catch {
			return [{ days: [], hours: trimmed }];
		}
	}
	if (!Array.isArray(parsed)) return [];
	return parsed
		.map((rule): WorkingHoursRule | null => {
			if (!rule || typeof rule !== "object") return null;
			const record = rule as { days?: unknown; hours?: unknown };
			const hours = typeof record.hours === "string" ? record.hours : "";
			const days = Array.isArray(record.days) ? record.days.filter(isWeekday) : [];
			return { days: sortDays(days), hours };
		})
		.filter((rule): rule is WorkingHoursRule => rule !== null);
}

/** Human-readable label for a rule's day set, collapsing consecutive runs. */
export function formatDays(days: Weekday[]): string {
	if (days.length === 0) return "";
	const ordered = sortDays(days);
	const runs: Weekday[][] = [];
	for (const day of ordered) {
		const lastRun = runs.at(-1);
		const previous = lastRun?.at(-1);
		if (lastRun && previous && WEEKDAY_ORDER.indexOf(day) === WEEKDAY_ORDER.indexOf(previous) + 1) {
			lastRun.push(day);
		} else {
			runs.push([day]);
		}
	}
	return runs
		.map((run) => {
			const first = run[0];
			const last = run[run.length - 1];
			if (!first || !last) return "";
			if (first === last) return WEEKDAY_LABELS[first];
			return `${WEEKDAY_LABELS[first]}–${WEEKDAY_LABELS[last]}`;
		})
		.join(", ");
}

/** One-line, human-readable summary of the whole schedule. */
export function formatWorkingHours(rules: WorkingHoursRule[]): string {
	return rules
		.filter((rule) => rule.days.length > 0 || rule.hours.trim())
		.map((rule) => {
			const days = formatDays(rule.days);
			const hours = rule.hours.trim();
			if (days && hours) return `${days}՝ ${hours}`;
			return days || hours;
		})
		.join(", ");
}
