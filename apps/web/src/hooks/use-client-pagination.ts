import { useEffect, useMemo, useState } from "react";

export interface UseClientPaginationOptions<T> {
	items: T[];
	defaultPerPage: number;
	resetKey?: number | string | undefined;
}

export function useClientPagination<T>({
	items,
	defaultPerPage,
	resetKey,
}: UseClientPaginationOptions<T>) {
	const [currentPage, setCurrentPage] = useState(1);
	const [itemsPerPage, setItemsPerPage] = useState(defaultPerPage);

	useEffect(() => {
		setCurrentPage(1);
	}, [items.length, resetKey]);

	const totalPages = Math.max(1, Math.ceil(items.length / itemsPerPage));
	const activePage = Math.min(Math.max(1, currentPage), totalPages);

	useEffect(() => {
		if (currentPage !== activePage) {
			setCurrentPage(activePage);
		}
	}, [currentPage, activePage]);

	const paginatedItems = useMemo(() => {
		const startIndex = (activePage - 1) * itemsPerPage;
		return items.slice(startIndex, startIndex + itemsPerPage);
	}, [items, activePage, itemsPerPage]);

	return {
		currentPage,
		setCurrentPage,
		itemsPerPage,
		setItemsPerPage,
		totalPages,
		activePage,
		paginatedItems,
	};
}
