import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { SortableGrid } from "@/components/ui/sortable-grid";
import { useListReorder } from "@/hooks/use-list-reorder";
import { reorderMenuItems } from "@/lib/api/admin-menu";
import type {
	AdminMenuItemData,
	GroupData,
	StudentGroupData,
	TestData,
	UserItem,
} from "@/lib/api/types";
import { logger } from "@/lib/observability/logger";
import { buildMenuDefs, isMenuTabKey, MENU_TAB_KEYS, type MenuTabKey } from "./sidebar/menuDefs";
import { SidebarBrand } from "./sidebar/SidebarBrand";
import { SidebarFooter } from "./sidebar/SidebarFooter";
import { SidebarItem } from "./sidebar/SidebarItem";
import type { TabType } from "./types";

type KnownMenuItem = AdminMenuItemData & { tabKey: MenuTabKey };

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function AdminSidebar({
	activeTab,
	onSelectTab,
	groups,
	tests,
	students,
	unseenLeadsCount,
	studentGroups,
	menuItems,
	onMenuItemsChange,
	open,
	onClose,
}: {
	activeTab: TabType;
	onSelectTab: (tab: TabType) => void;
	groups: GroupData[];
	tests: TestData[];
	students: UserItem[];
	unseenLeadsCount: number;
	studentGroups: StudentGroupData[];
	menuItems: AdminMenuItemData[];
	onMenuItemsChange: Dispatch<SetStateAction<AdminMenuItemData[]>>;
	open: boolean;
	onClose: () => void;
}) {
	const menuDefs = useMemo(
		() =>
			buildMenuDefs({
				groups,
				tests,
				students,
				unseenLeadsCount,
				studentGroups,
			}),
		[groups, tests, students, unseenLeadsCount, studentGroups],
	);

	const knownItems = useMemo<KnownMenuItem[]>(() => {
		const known = menuItems.filter((m): m is KnownMenuItem => isMenuTabKey(m.tabKey));
		if (known.length === 0) {
			return MENU_TAB_KEYS.map((tabKey, i) => ({
				id: i + 1,
				tabKey,
				sortControl: i + 1,
			}));
		}
		const present = new Set(known.map((item) => item.tabKey));
		const missing = MENU_TAB_KEYS.filter((tabKey) => !present.has(tabKey));
		if (missing.length === 0) return known;
		const maxId = known.reduce((max, item) => Math.max(max, item.id), 0);
		const maxSort = known.reduce((max, item) => Math.max(max, item.sortControl), 0);
		return [
			...known,
			...missing.map((tabKey, i) => ({
				id: maxId + i + 1,
				tabKey,
				sortControl: maxSort + i + 1,
			})),
		];
	}, [menuItems]);

	const { localItems, handleDragEnd } = useListReorder<KnownMenuItem, AdminMenuItemData>({
		items: knownItems,
		reorder: reorderMenuItems,
		onChange: onMenuItemsChange,
		successMessage: "Մենյուի հերթականությունը պահպանվեց",
		onError: (err) =>
			logger.error("admin_sidebar.reorder_failed", "reorderMenuItems error", { error: err }),
	});

	const navRef = useRef<HTMLElement | null>(null);
	const hasMeasuredRef = useRef(false);
	const skipNextIndicatorAnimRef = useRef(false);
	const [isDraggingNav, setIsDraggingNav] = useState(false);
	const [indicator, setIndicator] = useState<{
		top: number;
		height: number;
		visible: boolean;
		animate: boolean;
	}>({
		top: 0,
		height: 44,
		visible: false,
		animate: false,
	});

	const updateIndicator = useCallback(() => {
		const navEl = navRef.current;
		if (!navEl) return;
		const activeBtn = navEl.querySelector<HTMLElement>(`[data-sidebar-tab="${activeTab}"]`);
		if (!activeBtn) {
			setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
			return;
		}
		let top = 0;
		let node: HTMLElement | null = activeBtn;
		while (node && node !== navEl) {
			top += node.offsetTop;
			node = node.offsetParent as HTMLElement | null;
		}
		const height = activeBtn.offsetHeight || 44;
		const shouldAnimate = hasMeasuredRef.current && !skipNextIndicatorAnimRef.current;
		hasMeasuredRef.current = true;
		skipNextIndicatorAnimRef.current = false;
		setIndicator((prev) => {
			if (
				prev.top === top &&
				prev.height === height &&
				prev.visible &&
				prev.animate === shouldAnimate
			) {
				return prev;
			}
			return { top, height, visible: true, animate: shouldAnimate };
		});
	}, [activeTab]);

	const handleNavDragStart = useCallback(() => {
		setIsDraggingNav(true);
	}, []);

	const handleNavDragEnd = useCallback(
		(event: Parameters<typeof handleDragEnd>[0]) => {
			skipNextIndicatorAnimRef.current = true;
			setIsDraggingNav(false);
			return handleDragEnd(event);
		},
		[handleDragEnd],
	);

	const handleNavDragCancel = useCallback(() => {
		skipNextIndicatorAnimRef.current = true;
		setIsDraggingNav(false);
	}, []);

	useIsoLayoutEffect(() => {
		if (!isDraggingNav) {
			updateIndicator();
		}
	}, [updateIndicator, localItems, isDraggingNav]);

	useEffect(() => {
		// Re-measure once after SortableGrid mounts its DndContext tree
		const raf = requestAnimationFrame(() => updateIndicator());
		window.addEventListener("resize", updateIndicator);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener("resize", updateIndicator);
		};
	}, [updateIndicator]);

	return (
		<>
			{open && (
				<button
					type="button"
					aria-label="Փակել ընտրացանկը"
					onClick={onClose}
					className="fixed inset-0 z-40 cursor-default bg-slate-900/50 backdrop-blur-sm md:hidden"
				/>
			)}
			<aside
				className={`fixed inset-y-0 left-0 z-50 flex w-[min(80vw,17rem)] shrink-0 flex-col justify-between overflow-y-auto no-scrollbar border-r border-slate-200/70 bg-white/95 p-6 backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-slate-800/80 dark:bg-[#111622]/95 md:sticky md:top-0 md:z-30 md:h-screen md:w-64 md:translate-x-0 md:transition-none lg:w-72 ${
					open ? "translate-x-0" : "-translate-x-full"
				}`}
			>
				<div>
					<SidebarBrand onSelectTab={onSelectTab} />
					<nav ref={navRef} className="relative space-y-1.5">
						<div
							aria-hidden="true"
							className={`pointer-events-none absolute inset-x-0 top-0 z-0 rounded-xl bg-primary shadow-md shadow-primary/30 ${
								indicator.animate && !isDraggingNav
									? "transition-[transform,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
									: "transition-none"
							}`}
							style={{
								transform: `translate3d(0, ${indicator.top}px, 0)`,
								height: `${indicator.height}px`,
								opacity: indicator.visible && !isDraggingNav ? 1 : 0,
							}}
						/>
						<SortableGrid
							items={localItems}
							enabled
							strategy="vertical"
							gridClassName="space-y-1.5"
							onDragStart={handleNavDragStart}
							onDragEnd={handleNavDragEnd}
							onDragCancel={handleNavDragCancel}
							renderItem={({ item, enabled, isOverlay, dragHandle }) => (
								<SidebarItem
									key={item.tabKey}
									tabKey={item.tabKey}
									def={menuDefs[item.tabKey]}
									active={activeTab === item.tabKey}
									enabled={enabled}
									isDragging={isOverlay}
									isDraggingAny={isDraggingNav}
									dragHandle={dragHandle}
									onSelect={onSelectTab}
								/>
							)}
						/>
					</nav>
				</div>
				<SidebarFooter activeTab={activeTab} onSelectTab={onSelectTab} />
			</aside>
		</>
	);
}
