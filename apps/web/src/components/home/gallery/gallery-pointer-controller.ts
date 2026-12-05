import type { MutableRefObject } from "react";
import * as THREE from "three";
import type { GalleryCard } from "../gallery-data";
import { GALLERY_PHASES } from "./gallery-config";
import type { RibbonCardsSystem } from "./gallery-ribbon-cards";

export interface GalleryPointerController {
	getHoveredSlot: () => number;
	stepInertia: (dt: number) => void;
	updateHover: (isRibbonPhase: boolean) => void;
	dispose: () => void;
}

export function createGalleryPointerController({
	dom,
	camera,
	ribbon,
	scrollProgressRef,
	manualOffsetRef,
	onSelectCardRef,
	onHoverCardRef,
}: {
	dom: HTMLCanvasElement;
	camera: THREE.PerspectiveCamera;
	ribbon: RibbonCardsSystem;
	scrollProgressRef: MutableRefObject<number>;
	manualOffsetRef: MutableRefObject<number>;
	onSelectCardRef: MutableRefObject<(card: GalleryCard) => void>;
	onHoverCardRef: MutableRefObject<((card: GalleryCard | null, index: number) => void) | undefined>;
}): GalleryPointerController {
	const raycaster = new THREE.Raycaster();
	const pointer = new THREE.Vector2(-10, -10);
	const cachedRect = { left: 0, top: 0, width: 1, height: 1 };
	let rectDirty = true;
	let isPointerInside = false;
	let isDragging = false;
	let dragStartX = 0;
	let dragStartOffset = 0;
	let dragMovedDistance = 0;
	let dragVelocity = 0;
	let lastDragX = 0;
	let hoveredSlot = -1;
	let lastCursor = "";
	let pointerDirty = false;
	let lastHoverScroll = Number.NaN;
	let lastHoverManual = Number.NaN;

	const setCursor = (cursor: string) => {
		if (lastCursor === cursor) return;
		lastCursor = cursor;
		dom.style.cursor = cursor;
	};

	const syncRect = () => {
		const rect = dom.getBoundingClientRect();
		cachedRect.left = rect.left;
		cachedRect.top = rect.top;
		cachedRect.width = Math.max(1, rect.width);
		cachedRect.height = Math.max(1, rect.height);
		rectDirty = false;
	};

	const markRectDirty = () => {
		rectDirty = true;
	};

	const emitHover = (nextSlot: number) => {
		if (nextSlot === hoveredSlot) return;
		hoveredSlot = nextSlot;
		onHoverCardRef.current?.(
			hoveredSlot >= 0 ? (ribbon.entries[hoveredSlot]?.card ?? null) : null,
			hoveredSlot >= 0 ? (ribbon.entries[hoveredSlot]?.itemIndex ?? -1) : -1,
		);
	};

	const updatePointer = (clientX: number, clientY: number) => {
		if (rectDirty) syncRect();
		pointer.set(
			((clientX - cachedRect.left) / cachedRect.width) * 2 - 1,
			-((clientY - cachedRect.top) / cachedRect.height) * 2 + 1,
		);
		pointerDirty = true;
	};

	const pickCardAtPointer = () => {
		const visibleMeshes: THREE.Object3D[] = [];
		for (const entry of ribbon.entries) {
			if (entry.mesh.visible) visibleMeshes.push(entry.mesh);
		}
		if (visibleMeshes.length === 0) return null;
		raycaster.setFromCamera(pointer, camera);
		const hits = raycaster.intersectObjects(visibleMeshes, false);
		const firstHit = hits[0];
		return firstHit ? (ribbon.meshToEntry.get(firstHit.object) ?? null) : null;
	};

	const onPointerDown = (event: PointerEvent) => {
		const curP = scrollProgressRef.current;
		if (curP < GALLERY_PHASES.ribbonStart || curP >= GALLERY_PHASES.ribbonEnd) return;
		syncRect();
		updatePointer(event.clientX, event.clientY);
		isDragging = true;
		dragStartX = event.clientX;
		lastDragX = event.clientX;
		dragStartOffset = manualOffsetRef.current;
		dragMovedDistance = 0;
		dragVelocity = 0;
		try {
			dom.setPointerCapture(event.pointerId);
		} catch {
			// Synthetic pointer events do not always support capture.
		}
		setCursor("grabbing");
	};

	const onPointerMove = (event: PointerEvent) => {
		isPointerInside = true;
		if (!isDragging) {
			const curP = scrollProgressRef.current;
			if (curP < GALLERY_PHASES.ribbonStart || curP >= GALLERY_PHASES.ribbonEnd) return;
		}
		updatePointer(event.clientX, event.clientY);
		if (!isDragging) return;
		const dx = event.clientX - dragStartX;
		const stepDx = event.clientX - lastDragX;
		lastDragX = event.clientX;
		dragMovedDistance += Math.abs(stepDx);
		const sensitivity = cachedRect.width < 640 ? 0.008 : 0.0055;
		manualOffsetRef.current = dragStartOffset - dx * sensitivity;
		dragVelocity = -stepDx * sensitivity * 0.55;
	};

	const finishDrag = (event: PointerEvent, allowSelect: boolean) => {
		if (!isDragging) return;
		isDragging = false;
		try {
			dom.releasePointerCapture(event.pointerId);
		} catch {
			// The pointer may already have been released by the browser.
		}
		if (allowSelect && dragMovedDistance < 8) {
			updatePointer(event.clientX, event.clientY);
			const hitEntry = pickCardAtPointer();
			if (hitEntry) onSelectCardRef.current(hitEntry.card);
		}
		setCursor(hoveredSlot >= 0 ? "pointer" : "grab");
	};

	const onPointerUp = (event: PointerEvent) => finishDrag(event, true);
	const onPointerCancel = (event: PointerEvent) => finishDrag(event, false);

	const onPointerLeave = () => {
		isPointerInside = false;
		pointerDirty = false;
		pointer.set(-10, -10);
		if (!isDragging) emitHover(-1);
	};

	syncRect();
	setCursor("grab");
	dom.style.touchAction = "pan-y";
	dom.addEventListener("pointerdown", onPointerDown);
	dom.addEventListener("pointermove", onPointerMove);
	dom.addEventListener("pointerup", onPointerUp);
	dom.addEventListener("pointercancel", onPointerCancel);
	dom.addEventListener("pointerleave", onPointerLeave);
	window.addEventListener("resize", markRectDirty, { passive: true });
	window.addEventListener("scroll", markRectDirty, { passive: true });

	return {
		getHoveredSlot: () => hoveredSlot,
		stepInertia: (dt: number) => {
			if (!isDragging && Math.abs(dragVelocity) > 0.00025) {
				manualOffsetRef.current += dragVelocity;
				dragVelocity *= 0.92 ** (dt * 60);
			}
			if (!isDragging) {
				manualOffsetRef.current = THREE.MathUtils.clamp(manualOffsetRef.current, -5.0, 5.0);
			}
		},
		updateHover: (isRibbonPhase: boolean) => {
			if (isPointerInside && !isDragging && isRibbonPhase) {
				const scrollChanged = Math.abs(scrollProgressRef.current - lastHoverScroll) > 1e-4;
				const manualChanged = Math.abs(manualOffsetRef.current - lastHoverManual) > 1e-4;
				if (!pointerDirty && !scrollChanged && !manualChanged) return;
				pointerDirty = false;
				lastHoverScroll = scrollProgressRef.current;
				lastHoverManual = manualOffsetRef.current;
				const pickedEntry = pickCardAtPointer();
				emitHover(pickedEntry ? pickedEntry.slot : -1);
				setCursor(hoveredSlot >= 0 ? "pointer" : "grab");
			} else if (!isRibbonPhase) {
				emitHover(-1);
				setCursor("default");
			}
		},
		dispose: () => {
			dom.removeEventListener("pointerdown", onPointerDown);
			dom.removeEventListener("pointermove", onPointerMove);
			dom.removeEventListener("pointerup", onPointerUp);
			dom.removeEventListener("pointercancel", onPointerCancel);
			dom.removeEventListener("pointerleave", onPointerLeave);
			window.removeEventListener("resize", markRectDirty);
			window.removeEventListener("scroll", markRectDirty);
			onHoverCardRef.current?.(null, -1);
		},
	};
}
