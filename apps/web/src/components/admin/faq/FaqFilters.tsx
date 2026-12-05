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
					className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[image:var(--gradient-accent)] px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-accent/25 hover:brightness-110"
				>
					<Plus className="size-3.5" />
					Նոր Հարց
				</button>
			</div>
		</div>
	);
}
