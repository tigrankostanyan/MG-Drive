import {
	closestCenter,
	DndContext,
	type DragEndEvent,
	type DraggableAttributes,
	type DraggableSyntheticListeners,
	DragOverlay,
	type DragStartEvent,
	KeyboardSensor,
	type Modifier,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	rectSortingStrategy,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type ReactNode, useCallback, useEffect, useId, useMemo, useState } from "react";
import type { SortableItem } from "@/hooks/use-sortable-grid";

export type SortableDragHandle = {
	attributes: DraggableAttributes;
	listeners: DraggableSyntheticListeners;
};

export type SortableGridRenderProps<T extends SortableItem> = {
	item: T;
	enabled: boolean;
	isOverlay: boolean;
	dragHandle: SortableDragHandle | null;
};

type SortableGridProps<T extends SortableItem> = {
	items: T[];
	enabled?: boolean;
	strategy?: "grid" | "vertical";
	gridClassName?: string;
	onDragStart?: (event: DragStartEvent) => void;
	onDragEnd?: (event: DragEndEvent) => void | Promise<void>;
	onDragCancel?: () => void;
	renderItem: (props: SortableGridRenderProps<T>) => ReactNode;
	renderOverlay?: (item: T) => ReactNode;
};

const restrictToVerticalAxis: Modifier = ({ transform }) => ({
	...transform,
	x: 0,
});

export function SortableGrid<T extends SortableItem>({
	items,
	enabled = true,
	strategy = "grid",
	gridClassName = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
	onDragStart,
	onDragEnd,
	onDragCancel,
	renderItem,
	renderOverlay,
}: SortableGridProps<T>) {
	const dndId = useId();
	const [activeId, setActiveId] = useState<number | null>(null);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 6 },
		}),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	const [isMounted, setIsMounted] = useState(false);
	useEffect(() => {
		setIsMounted(true);
	}, []);

	const handleStart = useCallback(
		(event: DragStartEvent) => {
			setActiveId(Number(event.active.id));
			onDragStart?.(event);
		},
		[onDragStart],
	);

	const handleEnd = useCallback(
		(event: DragEndEvent) => {
			setActiveId(null);
			return onDragEnd?.(event);
		},
		[onDragEnd],
	);

	const handleCancel = useCallback(() => {
		setActiveId(null);
		onDragCancel?.();
	}, [onDragCancel]);

	const activeItem = useMemo(
		() => (activeId === null ? null : (items.find((item) => item.id === activeId) ?? null)),
		[activeId, items],
	);

	const sortingStrategy =
		strategy === "vertical" ? verticalListSortingStrategy : rectSortingStrategy;
	const modifiers = useMemo(
		() => (strategy === "vertical" ? [restrictToVerticalAxis] : undefined),
		[strategy],
	);

	if (!enabled || !isMounted) {
		return (
			<div className={gridClassName}>
				{items.map((item) => (
					<div key={item.id} className="relative z-0 hover:z-10 focus-within:z-10">
						{renderItem({
							item,
							enabled: false,
							isOverlay: false,
							dragHandle: null,
						})}
					</div>
				))}
			</div>
		);
	}

	return (
		<DndContext
			id={dndId}
			sensors={sensors}
			collisionDetection={closestCenter}
			autoScroll={strategy !== "vertical"}
			{...(modifiers ? { modifiers } : {})}
			onDragStart={handleStart}
			onDragEnd={handleEnd}
			onDragCancel={handleCancel}
		>
			<SortableContext items={items.map((item) => item.id)} strategy={sortingStrategy}>
				<div className={gridClassName}>
					{items.map((item) => (
						<SortableCard
							key={item.id}
							item={item}
							hasOverlay={Boolean(renderOverlay)}
							renderItem={renderItem}
						/>
					))}
				</div>
			</SortableContext>
			{renderOverlay && (
				<DragOverlay dropAnimation={null}>
					{activeItem ? renderOverlay(activeItem) : null}
				</DragOverlay>
			)}
		</DndContext>
	);
}

function SortableCard<T extends SortableItem>({
	item,
	hasOverlay,
	renderItem,
}: {
	item: T;
	hasOverlay: boolean;
	renderItem: (props: SortableGridRenderProps<T>) => ReactNode;
}) {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
		id: item.id,
	});

	const style = {
		transform: CSS.Translate.toString(transform),
		transition: isDragging ? "none" : (transition ?? "none"),
		willChange: isDragging ? ("transform" as const) : undefined,
		position: "relative" as const,
	};

	const zClass = isDragging ? (hasOverlay ? "z-0" : "z-50") : "z-0 hover:z-10 focus-within:z-10";

	return (
		<div ref={setNodeRef} style={style} className={zClass}>
			{renderItem({
				item,
				enabled: true,
				isOverlay: isDragging,
				dragHandle: { attributes, listeners },
			})}
		</div>
	);
}
