import { Search } from "lucide-react";

const DEFAULT_INPUT_CLASS =
	"h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-xs shadow-xs outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100";

/** Search box used by the admin list views. */
export function SearchInput({
	value,
	onChange,
	placeholder,
	className = "w-full sm:max-w-sm",
	inputClassName = DEFAULT_INPUT_CLASS,
}: {
	value: string;
	onChange: (value: string) => void;
	placeholder: string;
	className?: string;
	inputClassName?: string;
}) {
	return (
		<div className={`relative ${className}`}>
			<Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
			<input
				type="text"
				placeholder={placeholder}
				aria-label={placeholder}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				className={inputClassName}
			/>
		</div>
	);
}
