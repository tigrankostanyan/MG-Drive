/** Copy text to clipboard with fallback for non-HTTPS / older browsers. */
export async function copyToClipboard(text: string): Promise<boolean> {
	const value = text.trim();
	if (!value) return false;

	try {
		if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(value);
			return true;
		}
	} catch {
		// Fall through to execCommand fallback
	}

	try {
		if (typeof document !== "undefined") {
			const textarea = document.createElement("textarea");
			textarea.value = value;
			textarea.setAttribute("readonly", "");
			textarea.style.position = "fixed";
			textarea.style.opacity = "0";
			textarea.style.pointerEvents = "none";
			document.body.appendChild(textarea);
			textarea.select();
			const ok = document.execCommand("copy");
			document.body.removeChild(textarea);
			return ok;
		}
	} catch {
		return false;
	}

	return false;
}

/** Build a Google Maps search URL for a street address. */
export function getGoogleMapsUrl(address?: string | null): string | null {
	const trimmed = address?.trim();
	if (!trimmed) return null;
	return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
}
