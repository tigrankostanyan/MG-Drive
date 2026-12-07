import { ChevronLeft, ChevronRight } from "lucide-react";
import type * as React from "react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
	className,
	classNames,
	showOutsideDays = true,
	components,
	...props
}: CalendarProps) {
	return (
		<DayPicker
			showOutsideDays={showOutsideDays}
			className={cn("w-fit p-3", className)}
			classNames={{
				root: "w-[252px]",
				months: "relative flex flex-col",
				month: "flex flex-col gap-2.5",
				month_caption: "flex h-7 items-center justify-center px-8",
				caption_label: "text-xs font-bold capitalize text-slate-900 dark:text-white",
				nav: "absolute inset-x-0 top-0 flex h-7 items-center justify-between",
				button_previous:
					"inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
				button_next:
					"inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800",
				month_grid: "w-full table-fixed border-collapse",
				weekday: "h-7 p-0 text-center text-[11px] font-semibold text-slate-400 dark:text-slate-500",
				day: "p-0.5 text-center align-middle",
				day_button:
					"inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
				selected:
					"[&>button]:bg-primary [&>button]:text-white [&>button]:shadow-xs [&>button]:shadow-primary/30 [&>button]:hover:bg-primary [&>button]:hover:text-white",
				today:
					"[&>button]:bg-slate-100 [&>button]:font-bold [&>button]:text-primary dark:[&>button]:bg-slate-800",
				outside: "[&>button]:text-slate-300 dark:[&>button]:text-slate-600",
				disabled: "[&>button]:pointer-events-none [&>button]:opacity-40",
				hidden: "invisible",
				...classNames,
			}}
			components={{
				Chevron: ({ orientation }) =>
					orientation === "left" ? (
						<ChevronLeft className="size-3.5" />
					) : (
						<ChevronRight className="size-3.5" />
					),
				...components,
			}}
			{...props}
		/>
	);
}
Calendar.displayName = "Calendar";

export { Calendar };
