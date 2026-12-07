import { Plus } from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";

export function FaqFilters({
	search,
	onSearchChange,
	onAdd,
}: {
	search: string;
	onSearchChange: (value: string) => void;
	onAdd: () => void;
}) {
	return (
		<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<SearchInput
				value={search}
				onChange={onSearchChange}
				placeholder="Փնտրել հարցը կամ պատասխանը..."
			/>
			<div className="flex items-center gap-2">
				<button
					type="button"
					onClick={onAdd}
					className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[image:var(--gradient-accent)] px-4 text-xs font-bold text-white shadow-md shadow-accent/25 hover:brightness-110 cursor-pointer"
				>
					<Plus className="size-4 shrink-0" />
					Նոր Հարց
				</button>
			</div>
		</div>
	);
}
