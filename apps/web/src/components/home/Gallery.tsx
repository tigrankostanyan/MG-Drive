import { useCallback, useEffect, useMemo, useState } from "react";
import { useGalleries } from "@/hooks/use-galleries";
import { Gallery3DCanvas } from "./Gallery3DCanvas";
import { GalleryGridFallback } from "./gallery/GalleryGridFallback";
import { GalleryGridHeader } from "./gallery/GalleryGridHeader";
import { GalleryLightbox } from "./gallery/GalleryLightbox";
import { GalleryProgressCue } from "./gallery/GalleryProgressCue";
import { GalleryTiltedMarquee } from "./gallery/GalleryTiltedMarquee";
import { GalleryTypography } from "./gallery/GalleryTypography";
import {
	useGalleryRefs,
	useGalleryScroll,
	useGalleryStaticFallback,
} from "./gallery/use-gallery-scroll";
import { type GalleryCard, toGalleryCards } from "./gallery-data";

export function Gallery() {
	const rawGalleries = useGalleries();
	const items = useMemo(() => toGalleryCards(rawGalleries), [rawGalleries]);
	const refs = useGalleryRefs();

	const { isStaticFallback, markWebglUnavailable } = useGalleryStaticFallback();
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

	useGalleryScroll({ refs, itemCount: items.length, staticFallback: isStaticFallback });

	useEffect(() => {
		if (lightboxIndex === null) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setLightboxIndex(null);
			else if (e.key === "ArrowRight")
				setLightboxIndex((p) => (p === null ? null : (p + 1) % items.length));
			else if (e.key === "ArrowLeft")
				setLightboxIndex((p) => (p === null ? null : (p - 1 + items.length) % items.length));
		};
		window.addEventListener("keydown", onKeyDown);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [lightboxIndex, items.length]);

	const handleSelectCard = useCallback(
		(card: GalleryCard) => {
			const idx = items.findIndex((item) => item.id === card.id);
			if (idx >= 0) setLightboxIndex(idx);
		},
		[items],
	);

	if (items.length === 0) return null;

	const lightbox = (
		<GalleryLightbox
			items={items}
			index={lightboxIndex}
			onClose={() => setLightboxIndex(null)}
			onSelect={setLightboxIndex}
		/>
	);

	if (isStaticFallback) {
		return (
			<section
				id="gallery"
				aria-label="Պատկերասրահ"
				className="relative z-10 bg-[#f6f7fa] dark:bg-[#080c15] text-slate-950 dark:text-white border-t border-slate-200/70 dark:border-white/10 py-20 sm:py-28"
			>
				<div className="container">
					<GalleryGridFallback items={items} onSelect={setLightboxIndex} />
				</div>
				{lightbox}
			</section>
		);
	}

	return (
		<section
			ref={refs.sectionRef}
			id="gallery"
			aria-label="Պատկերասրահ"
			className="relative z-10 h-[360vh] sm:h-[440vh] lg:h-[540vh] bg-[#f1f1ef] dark:bg-[#080c15] text-slate-950 dark:text-white border-y border-slate-200/70 dark:border-white/10"
		>
			<div className="sticky top-0 w-full h-[100svh] overflow-hidden bg-[#f1f1ef] dark:bg-[#080c15]">
				<div
					className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center select-none px-4"
					style={{ perspective: "1100px" }}
				>
					<GalleryTypography topLineRef={refs.topLineRef} bottomLineRef={refs.bottomLineRef} />
				</div>

				<div ref={refs.canvasWrapRef} className="absolute inset-0 z-10">
					<Gallery3DCanvas
						items={items}
						scrollProgressRef={refs.scrollProgressRef}
						manualOffsetRef={refs.manualOffsetRef}
						onSelectCard={handleSelectCard}
						onWebGLUnavailable={markWebglUnavailable}
					/>
				</div>

				<GalleryTiltedMarquee
					stageRef={refs.tiltedStageRef}
					items={items}
					onSelect={setLightboxIndex}
				/>

				<GalleryGridHeader gridHeaderRef={refs.gridHeaderRef} itemCount={items.length} />
				<GalleryProgressCue cueRef={refs.cueRef} progressFillRef={refs.progressFillRef} />
			</div>

			{lightbox}
		</section>
	);
}
