import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { isHeroReady, subscribeHeroReady } from "@/components/home/hero/scene/hero-ready";
import { resolveSiteLogoUrl, useSiteSetting } from "@/hooks/use-site-setting";
import type { SiteSettingItem } from "@/lib/api/site-setting";

const MIN_SHOW_MS = 380;
const MAX_WAIT_MS = 1400;
const FADE_MS = 350;

/** Lightweight home logo preloader that smoothly reveals once the 3D hero is ready. */
export function PageLoader({
	initialSiteSetting = null,
}: {
	initialSiteSetting?: SiteSettingItem | null;
}) {
	const isHome = useRouterState({ select: (s) => s.location.pathname === "/" });
	const [phase, setPhase] = useState<"show" | "fade" | "gone">("show");
	const siteSetting = useSiteSetting(initialSiteSetting);
	const logoUrl = resolveSiteLogoUrl(siteSetting);

	useEffect(() => {
		if (!isHome || phase !== "show") return;
		const startedAt = performance.now();
		let minTimer = 0;
		let lifted = false;

		const triggerFade = () => {
			if (lifted) return;
			lifted = true;
			const elapsed = performance.now() - startedAt;
			const remaining = Math.max(0, MIN_SHOW_MS - elapsed);
			if (remaining > 0) {
				minTimer = window.setTimeout(() => {
					requestAnimationFrame(() => setPhase("fade"));
				}, remaining);
			} else {
				requestAnimationFrame(() => requestAnimationFrame(() => setPhase("fade")));
			}
		};

		const unsub = subscribeHeroReady(triggerFade);
		if (isHeroReady()) triggerFade();
		const maxTimer = window.setTimeout(triggerFade, MAX_WAIT_MS);

		return () => {
			unsub();
			window.clearTimeout(minTimer);
			window.clearTimeout(maxTimer);
		};
	}, [isHome, phase]);

	useEffect(() => {
		if (phase !== "fade") return;
		const timer = window.setTimeout(() => setPhase("gone"), FADE_MS);
		return () => window.clearTimeout(timer);
	}, [phase]);

	useEffect(() => {
		if (!isHome || phase !== "show") return;
		const root = document.documentElement;
		const prev = root.style.overflow;
		root.style.overflow = "hidden";
		return () => {
			root.style.overflow = prev;
		};
	}, [isHome, phase]);

	if (!isHome || phase === "gone") return null;

	return (
		<div
			role="status"
			aria-label="Բեռնվում է"
			className="mg-loader"
			style={{
				opacity: phase === "fade" ? 0 : 1,
				pointerEvents: phase === "fade" ? "none" : "auto",
			}}
		>
			<img
				src={logoUrl}
				alt="MG Drive"
				className="mg-loader__logo"
				width={220}
				height={66}
				fetchPriority="high"
			/>
			<span className="mg-loader__tag">MG Drive</span>
			<div className="mg-loader__bar" />
		</div>
	);
}
