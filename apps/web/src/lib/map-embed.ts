/** Keyless Google Maps embed helpers. */

const DEFAULT_ZOOM = 16;

export type LatLng = { lat: number; lng: number };

function isValidLatLng(lat: number, lng: number): boolean {
	return (
		Number.isFinite(lat) &&
		Number.isFinite(lng) &&
		lat >= -90 &&
		lat <= 90 &&
		lng >= -180 &&
		lng <= 180
	);
}

/** Build a keyless Google Maps embed URL centred on the given point. */
export function buildMapEmbedUrl(point: LatLng, zoom = DEFAULT_ZOOM): string {
	const lat = point.lat.toFixed(6);
	const lng = point.lng.toFixed(6);
	return `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
}

/** Extract `{ lat, lng }` from a Google Maps embed URL, if present. */
export function parseCoordsFromEmbed(raw: string | undefined): LatLng | null {
	if (!raw) return null;
	const trimmed = raw.trim();

	const qMatch = trimmed.match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
	if (qMatch) {
		const lat = Number(qMatch[1]);
		const lng = Number(qMatch[2]);
		if (isValidLatLng(lat, lng)) return { lat, lng };
	}

	// `pb=` embeds carry `!2d<lng>!3d<lat>` (note the reversed order).
	const lngMatch = trimmed.match(/!2d(-?\d+(?:\.\d+)?)/);
	const latMatch = trimmed.match(/!3d(-?\d+(?:\.\d+)?)/);
	if (lngMatch && latMatch) {
		const lat = Number(latMatch[1]);
		const lng = Number(lngMatch[1]);
		if (isValidLatLng(lat, lng)) return { lat, lng };
	}

	return null;
}
