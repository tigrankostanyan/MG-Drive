import { ArrowLeft, Plus } from "lucide-react";

export function QuestionsHeader({
	title,
	questionsCount,
	onBack,
	onAdd,
}: {
	title: string;
	questionsCount: number;
	onBack: () => void;
	onAdd: () => void;
}) {
	return (
		<div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
			<div className="flex items-center gap-4">
				<button
					type="button"
					onClick={onBack}
					className="grid size-11 place-items-center rounded-xl bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
				>
					<ArrowLeft className="size-5" />
				</button>
				<div>
					<h2 className="text-xl font-black text-slate-900 dark:text-white">{title}</h2>
					<p className="mt-1 text-sm font-semibold text-slate-500">
						Ընդհանուր {questionsCount} հարց
					</p>
				</div>
			</div>
			<button
				type="button"
				onClick={onAdd}
				className="flex items-center gap-2 rounded-xl bg-[image:var(--gradient-accent)] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-accent/25 transition-all hover:brightness-110"
			>
				<Plus className="size-4.5" /> Ավելացնել Հարց
			</button>
		</div>
	);
}
