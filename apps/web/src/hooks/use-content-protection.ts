import { useEffect } from "react";
import { enableContentProtection } from "@/lib/content-protection";

export function useContentProtection(enabled: boolean, blurOnBlur: boolean): void {
	useEffect(() => {
		if (!enabled) return;
		return enableContentProtection({ blurOnBlur });
	}, [enabled, blurOnBlur]);
}
