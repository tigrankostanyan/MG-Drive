import { createFileRoute, useLoaderData, useRouterState } from "@tanstack/react-router";
import { lazy, Suspense, useEffect } from "react";
import { AboutUs } from "@/components/home/AboutUs";
import { Hero } from "@/components/home/Hero";
import { Program } from "@/components/home/Program";
import { Steps } from "@/components/home/Steps";
import { HomePageSkeleton } from "@/components/ui/page-skeleton";
import { getAboutSetting } from "@/lib/api/about-setting";
import { fetchFaqs } from "@/lib/api/faq";
import { getHeroSetting } from "@/lib/api/hero-setting";
import { fetchProgramCards } from "@/lib/api/program-card";
import { scrollToHomeSection } from "@/lib/nav-config";
import { faqJsonLd, jsonLd, pageSeo, SITE_NAME, SITE_TAGLINE } from "@/lib/seo";
import { cachedPublic } from "@/lib/ssr-cache";

const Gallery = lazy(() =>
	import("@/components/home/Gallery").then((m) => ({ default: m.Gallery })),
);
const Testimonials = lazy(() =>
	import("@/components/home/Testimonials").then((m) => ({ default: m.Testimonials })),
);
const Faq = lazy(() => import("@/components/home/Faq").then((m) => ({ default: m.Faq })));

const HOME_SEO = pageSeo({
	title: `${SITE_NAME} — ${SITE_TAGLINE}`,
	description:
		"Ժամանակակից վարման դպրոց՝ տեսական խմբեր, քննական թեստեր և գործնական վարման դասեր Երևանում։",
	path: "/",
});

export const Route = createFileRoute("/")({
	pendingComponent: HomePageSkeleton,
	pendingMs: 0,
	loader: async ({ context }) => {
		const [heroRes, aboutRes, faqRes, programRes] = await Promise.all([
			cachedPublic("hero", () => getHeroSetting().catch(() => ({ data: null }))),
			cachedPublic("about", () => getAboutSetting().catch(() => ({ data: null }))),
			cachedPublic("faqs", () => fetchFaqs().catch(() => ({ data: [] }))),
			cachedPublic("program-cards", () => fetchProgramCards().catch(() => ({ data: [] }))),
		]);
		if (faqRes.data.length > 0) context.queryClient.setQueryData(["faqs"], faqRes.data);
		return {
			hero: heroRes.data,
			about: aboutRes.data,
			faqs: faqRes.data,
			programCards: programRes.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: HOME_SEO.meta,
		links: HOME_SEO.links,
		scripts: jsonLd(
			faqJsonLd((loaderData?.faqs ?? []).map((f) => ({ q: f.question, a: f.answer }))),
		),
	}),
	component: Index,
});

function Index() {
	const { hero, about, faqs, programCards } = useLoaderData({ from: "/" });
	const locationHash = useRouterState({ select: (s) => s.location.hash });

	useEffect(() => {
		const hash = (locationHash || window.location.hash).replace(/^#/, "");
		if (!hash) return;

		// Jump immediately on hash nav to skip 3D scroll fly-through.
		let userInteracted = false;
		const snap = () => {
			if (userInteracted) return;
			scrollToHomeSection(hash, { immediate: true });
		};
		snap();

		const cancelSnap = () => {
			userInteracted = true;
			ro?.disconnect();
			window.clearTimeout(settleTimer);
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (
				e.key === "ArrowDown" ||
				e.key === "ArrowUp" ||
				e.key === "PageDown" ||
				e.key === "PageUp" ||
				e.key === "Home" ||
				e.key === "End" ||
				e.key === " "
			) {
				cancelSnap();
			}
		};

		// Re-snap while lazy sections above/at the target (Gallery, Testimonials) expand.
		const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(snap) : null;
		ro?.observe(document.body);
		const settleTimer = window.setTimeout(() => ro?.disconnect(), 2500);

		window.addEventListener("wheel", cancelSnap, { passive: true, once: true });
		window.addEventListener("touchstart", cancelSnap, { passive: true, once: true });
		window.addEventListener("keydown", onKeyDown, { passive: true });

		return () => {
			ro?.disconnect();
			window.clearTimeout(settleTimer);
			window.removeEventListener("wheel", cancelSnap);
			window.removeEventListener("touchstart", cancelSnap);
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [locationHash]);

	return (
		<div>
			<Hero data={hero} />
			<AboutUs data={about} />
			<Steps />
			<Program cards={programCards} />
			<Suspense fallback={<div id="gallery" className="min-h-[80vh]" />}>
				<Gallery />
			</Suspense>
			<Suspense fallback={<div id="testimonials" className="min-h-[520px] bg-[#121317]" />}>
				<Testimonials />
			</Suspense>
			<Suspense fallback={<div id="faq" className="min-h-[560px]" />}>
				<Faq initialFaqs={faqs} />
			</Suspense>
		</div>
	);
}
