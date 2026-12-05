import type { GalleryItem } from "@/lib/api/types";
import { getGalleryImageUrl, pickGalleryImage } from "@/lib/media";

export interface GalleryCard {
	id: number;
	img: string;
	title: string;
	subtitle: string;
	span: string;
}

/** Repeats the original masonry rhythm for any number of items. */
const SPAN_CYCLE = [
	"md:col-span-1 md:row-span-2",
	"md:col-span-1 md:row-span-1",
	"md:col-span-1 md:row-span-1",
	"md:col-span-2 md:row-span-1",
];

function spanFor(index: number): string {
	return SPAN_CYCLE[index % SPAN_CYCLE.length] ?? "md:col-span-1 md:row-span-1";
}

/** Maps persisted gallery rows to view cards, dropping items without an image. */
export function toGalleryCards(items: GalleryItem[]): GalleryCard[] {
	return items
		.map((item, index) => {
			const img = getGalleryImageUrl(pickGalleryImage(item.files));
			if (!img) return null;
			return {
				id: item.id,
				img,
				title: item.title,
				subtitle: item.text ?? "",
				span: spanFor(index),
			};
		})
		.filter((card): card is GalleryCard => card !== null);
}
