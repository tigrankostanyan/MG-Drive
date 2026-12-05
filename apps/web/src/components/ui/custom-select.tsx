import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export interface CustomSelectOption {
	value: string;
	label: string;
}

export interface CustomSelectProps {
	value: string;
	onChange: (value: string) => void;
	options: CustomSelectOption[];
	placeholder?: string;
	className?: string;
	buttonClassName?: string;
	variant?: "pill" | "field";
	ariaLabel?: string;
}

const pillButton =
	"flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors";
const fieldButton =
	"flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-left outline-none transition-all hover:border-accent focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100";

export function CustomSelect({
	value,
	onChange,
	options,
	placeholder,
	className = "",
	buttonClassName = "",
	variant = "pill",
	ariaLabel,
}: CustomSelectProps) {
	const [isOpen, setIsOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const listboxId = useId();

	const selectedOption =
		options.find((o) => o.value === value) || (placeholder ? undefined : options[0]);
	const isPlaceholder = !selectedOption || selectedOption.value === "";

	useEffect(() => {
		if (!isOpen) return;
		function handleClickOutside(event: MouseEvent) {
			if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		}
		function handleEscape(event: KeyboardEvent) {
			if (event.key === "Escape") setIsOpen(false);
		}
		document.addEventListener("mousedown", handleClickOutside);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [isOpen]);

	const isField = variant === "field";

	return (
		<div
			className={`relative ${isField ? "block" : "inline-block"} ${className}`}
			ref={containerRef}
		>
			<button
				type="button"
				aria-haspopup="listbox"
				aria-expanded={isOpen}
				aria-controls={isOpen ? listboxId : undefined}
				aria-label={ariaLabel}
				onClick={() => setIsOpen((prev) => !prev)}
				className={`${isField ? fieldButton : pillButton} ${
					isField
						? ""
						: isOpen
							? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
							: "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
				} ${buttonClassName}`}
			>
				<span
					className={
						isField
							? isPlaceholder
								? "truncate text-slate-500 dark:text-slate-400"
								: "truncate text-slate-900 dark:text-slate-100"
							: undefined
					}
				>
					{selectedOption?.label ?? placeholder}
				</span>
				<ChevronDown
					className={`${isField ? "size-4 shrink-0" : "size-3"} text-slate-400 transition-transform duration-200 ${
						isOpen ? "rotate-180 text-primary" : ""
					}`}
				/>
			</button>

			{isOpen && (
				<div
					id={listboxId}
					role="listbox"
					aria-label={ariaLabel}
					className={`absolute top-full left-0 z-50 mt-2 flex flex-col gap-0.5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.16),0_4px_12px_-4px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-none animate-in fade-in zoom-in-95 duration-150 ${
						isField ? "min-w-full w-full" : "min-w-[120px]"
					}`}
				>
					{options.map((option) => {
						const isSelected = option.value === value;
						return (
							<button
								key={option.value}
								type="button"
								role="option"
								aria-selected={isSelected}
								onClick={() => {
									onChange(option.value);
									setIsOpen(false);
								}}
								className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition-all cursor-pointer ${
									isField ? "text-sm font-medium" : "text-[10px] font-bold uppercase tracking-wider"
								} ${
									isSelected
										? "bg-primary/10 text-primary font-semibold dark:bg-primary/20"
										: "text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
								}`}
							>
								<span>{option.label}</span>
								{isSelected && <Check className="size-4 shrink-0 text-primary" />}
							</button>
						);
					})}
				</div>
			)}
		</div>
	);
}
