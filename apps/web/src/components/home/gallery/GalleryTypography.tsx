import type { RefObject } from "react";
import { GALLERY_BOTTOM_TEXT, GALLERY_TOP_TEXT } from "./gallery-config";

interface GalleryTypographyProps {
	topLineRef: RefObject<HTMLDivElement | null>;
	bottomLineRef: RefObject<HTMLDivElement | null>;
}

const HEADLINE_STYLE = {
	fontSize: "clamp(1.875rem, 8.5vw, 8rem)",
	lineHeight: 1.08,
	letterSpacing: "-0.035em",
	fontWeight: 900,
	fontFeatureSettings: '"kern" 1, "liga" 1',
} as const;

/** Centered two-tone headline behind the gallery ribbon. */
export function GalleryTypography({ topLineRef, bottomLineRef }: GalleryTypographyProps) {
	return (
		<>
			<div
				ref={topLineRef}
				className="absolute"
				style={{
					opacity: 0,
					transition: "none",
					willChange: "transform, opacity",
					transformStyle: "preserve-3d",
				}}
			>
				<h2
					className="font-display font-black text-center whitespace-nowrap text-slate-950 dark:text-white"
					style={HEADLINE_STYLE}
				>
					{GALLERY_TOP_TEXT}
				</h2>
			</div>

			<div
				ref={bottomLineRef}
				className="absolute"
				style={{
					opacity: 0,
					transition: "none",
					willChange: "transform, opacity",
					transformStyle: "preserve-3d",
				}}
			>
				<div
					className="font-display font-black text-center whitespace-nowrap text-primary"
					style={HEADLINE_STYLE}
				>
					{GALLERY_BOTTOM_TEXT}
					<span className="text-slate-950 dark:text-white">.</span>
				</div>
			</div>
		</>
	);
}
