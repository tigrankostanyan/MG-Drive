import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, useRouterState } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { AuthModalProvider, useAuthModal } from "@/components/auth/auth-modal-context";
import { AuthKickModal } from "@/components/shared/AuthKickModal";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { MobileBottomNav } from "@/components/site/MobileBottomNav";
import { PageLoader } from "@/components/site/PageLoader";
import { PwaInstallDialog } from "@/components/site/PwaInstallDialog";
import { ScrollToTopButton } from "@/components/site/ScrollToTopButton";
import { ConfirmDialogProvider } from "@/components/ui/confirm-dialog";
import { Toaster } from "@/components/ui/sonner";
import { useContentProtection } from "@/hooks/use-content-protection";
import { useLenis } from "@/hooks/use-lenis";
import { registerServiceWorker } from "@/hooks/use-pwa-install";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import type { ContactItem } from "@/lib/api/types";
import { getMemoryUser, markUserReady, setMemoryUser } from "@/lib/api/user-store";
import type { SessionResult } from "@/lib/auth-guard";
import { env } from "@/lib/env";
import { connectSessionSSE, disconnectSessionSSE } from "@/lib/sse-client";
import { RouteProgress } from "./RouteProgress";

const { VITE_GOOGLE_CLIENT_ID: GOOGLE_CLIENT_ID } = env;

const LazyAuthModalWithGoogle = lazy(async () => {
	const [{ GoogleOAuthProvider }, { AuthModal }] = await Promise.all([
		import("@react-oauth/google"),
		import("@/components/auth/AuthModal"),
	]);
	return {
		default: function AuthModalWithGoogle() {
			return (
				<GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID} locale="hy">
					<AuthModal />
				</GoogleOAuthProvider>
			);
		},
	};
});
const LazyChatWidget = lazy(() =>
	import("@/components/site/ChatWidget").then((m) => ({ default: m.ChatWidget })),
);

/** Mounts Google OAuth + AuthModal on demand when the user opens sign-in. */
function DeferredAuthModal() {
	const { isOpen } = useAuthModal();
	const [shouldMount, setShouldMount] = useState(false);

	useEffect(() => {
		if (isOpen) {
			setShouldMount(true);
		}
	}, [isOpen]);

	if (!shouldMount) return null;
	return (
		<Suspense fallback={null}>
			<LazyAuthModalWithGoogle />
		</Suspense>
	);
}

/** Mounts children when browser is idle. */
function AfterIdle({ children }: { children: React.ReactNode }) {
	const [ready, setReady] = useState(false);
	useEffect(() => {
		if (typeof window.requestIdleCallback === "function") {
			const id = window.requestIdleCallback(() => setReady(true), { timeout: 4000 });
			return () => window.cancelIdleCallback(id);
		}
		const id = window.setTimeout(() => setReady(true), 2500);
		return () => window.clearTimeout(id);
	}, []);
	return ready ? children : null;
}

function AuthModalTriggerListener() {
	const { openAuthModal } = useAuthModal();
	useEffect(() => {
		if (typeof window === "undefined") return;
		if (window.sessionStorage.getItem("trigger_auth_modal") === "1") {
			window.sessionStorage.removeItem("trigger_auth_modal");
			openAuthModal();
		}
		const params = new URLSearchParams(window.location.search);
		if (params.get("auth") === "login") {
			openAuthModal();
			const url = new URL(window.location.href);
			url.searchParams.delete("auth");
			window.history.replaceState({}, "", url.toString());
		}
	}, [openAuthModal]);
	return null;
}

/** Providers, session bootstrap and the site/admin page chrome. */
export function RootLayout({
	queryClient,
	auth: resolvedAuth,
	contact,
	siteSetting,
}: {
	queryClient: QueryClient;
	auth: SessionResult | undefined;
	contact?: ContactItem | null | undefined;
	siteSetting?: SiteSettingItem | null | undefined;
}) {
	useEffect(() => {
		if (contact && !queryClient.getQueryData(["contact-info"])) {
			queryClient.setQueryData(["contact-info"], contact);
		}
		if (siteSetting && !queryClient.getQueryData(["site-setting"])) {
			queryClient.setQueryData(["site-setting"], siteSetting);
		}
	}, [contact, siteSetting, queryClient]);

	// Absent auth means no session; never dereference it unguarded.
	const auth: SessionResult = resolvedAuth ?? { status: "none" };
	const pathname = useRouterState({
		select: (s) => s.location.pathname,
	});
	const locationHash = useRouterState({
		select: (s) => s.location.hash,
	});
	const isAdminRoute = pathname.startsWith("/admin");
	const isProfileRoute = pathname.startsWith("/profile");
	const isTestRunnerRoute = /^\/tests\/[^/]+/.test(pathname);
	const isGroupDetailRoute = /^\/groups\/[^/]+/.test(pathname);
	const lenisRef = useLenis({ skip: isAdminRoute || isTestRunnerRoute || isGroupDetailRoute });

	useEffect(() => {
		if (typeof window === "undefined" || locationHash) return;
		if (lenisRef.current) {
			lenisRef.current.scrollTo(0, { immediate: true });
		} else {
			window.scrollTo(0, 0);
		}
	}, [pathname, locationHash, lenisRef]);

	const handleScrollToTop = () => {
		if (lenisRef.current) {
			lenisRef.current.scrollTo(0);
		} else {
			window.scrollTo({ top: 0, behavior: "smooth" });
		}
	};

	useEffect(() => {
		registerServiceWorker();
	}, []);

	// The SSR auth context is read once; seeding must not repeat on re-renders.
	const [initialAuth] = useState(() => auth);

	useEffect(() => {
		setMemoryUser(initialAuth.status === "ok" ? initialAuth.user : null);
		markUserReady();

		const syncSSE = () => {
			if (getMemoryUser()) connectSessionSSE();
			else disconnectSessionSSE();
		};
		syncSSE();
		window.addEventListener("auth-change", syncSSE);
		return () => window.removeEventListener("auth-change", syncSSE);
	}, [initialAuth]);

	// Route shape selectors; kept narrow so navigation doesn't re-render chrome.

	useContentProtection(!isAdminRoute, isTestRunnerRoute);

	return (
		<QueryClientProvider client={queryClient}>
			<ConfirmDialogProvider>
				<AuthModalProvider>
					<a
						href="#main-content"
						className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white dark:focus:bg-slate-900 focus:p-3 focus:rounded-full focus:ring-2 focus:ring-primary/50 focus:shadow-lg text-sm font-medium text-slate-700 dark:text-slate-200"
					>
						Անցնել հիմնական բովանդակությանը
					</a>
					<PageLoader initialSiteSetting={siteSetting ?? null} />
					<RouteProgress />
					<AuthKickModal />
					<DeferredAuthModal />
					<AuthModalTriggerListener />
					<PwaInstallDialog />
					<Toaster />
					{isAdminRoute ? (
						<div className="min-h-screen w-full bg-[#F8FAFC] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100">
							<div className="w-full min-h-screen">
								<Outlet />
							</div>
						</div>
					) : (
						<div className="flex min-h-screen flex-col overflow-x-clip bg-white">
							<Header
								initialUser={auth.status === "ok" ? auth.user : null}
								initialSessionStatus={auth.status}
								initialContact={contact ?? null}
								initialSiteSetting={siteSetting ?? null}
							/>
							<main
								id="main-content"
								className={`flex-1 pt-16 sm:pt-20 ${
									isTestRunnerRoute || isGroupDetailRoute
										? "bg-[#F8FAFC] dark:bg-[#0B0F19]"
										: "bg-white"
								}`}
							>
								<div key={pathname} className="page-transition">
									<Outlet />
								</div>
							</main>
							{!isTestRunnerRoute && (
								<Footer
									showCta={!isGroupDetailRoute && !isProfileRoute}
									initialSiteSetting={siteSetting ?? null}
								/>
							)}
							{!isTestRunnerRoute && <MobileBottomNav />}
							{!isTestRunnerRoute && <ScrollToTopButton onScrollTop={handleScrollToTop} />}
							{!isTestRunnerRoute && (
								<AfterIdle>
									<Suspense fallback={null}>
										<LazyChatWidget />
									</Suspense>
								</AfterIdle>
							)}
						</div>
					)}
				</AuthModalProvider>
			</ConfirmDialogProvider>
		</QueryClientProvider>
	);
}
