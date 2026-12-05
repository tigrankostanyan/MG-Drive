import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { type MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useContactInfo } from "@/hooks/use-contact-info";
import { useSession } from "@/hooks/use-session";
import { logout } from "@/lib/api/auth";
import type { SiteSettingItem } from "@/lib/api/site-setting";
import type { ContactItem } from "@/lib/api/types";
import type { AuthUser } from "@/lib/auth-guard";
import { normalizeUser } from "@/lib/auth-guard";
import {
	getVisibleNavItems,
	isNavItemActive,
	type NavItem,
	scrollToHomeSection,
} from "@/lib/nav-config";
import { logger } from "@/lib/observability/logger";
import { HeaderActions } from "./header/HeaderActions";
import { HeaderLogo } from "./header/HeaderLogo";
import { MobileMenu } from "./header/MobileMenu";
import { toHeaderUser } from "./header/user-helpers";
import { NavLink } from "./NavLink";

interface IndicatorStyle {
	left: number;
	width: number;
	visible: boolean;
	animated: boolean;
}

export function Header({
	initialUser = null,
	initialSessionStatus = "none",
	initialContact = null,
	initialSiteSetting = null,
}: {
	initialUser?: AuthUser | null;
	initialSessionStatus?: "ok" | "expired" | "none";
	initialContact?: ContactItem | null;
	initialSiteSetting?: SiteSettingItem | null;
}) {
	const [open, setOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const [activeSectionTo, setActiveSectionTo] = useState<string>("/");
	const clickLockUntilRef = useRef<number>(0);
	const contact = useContactInfo(initialContact);

	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const isHome = pathname === "/" || pathname === "";

	const [initial] = useState(() => toHeaderUser(initialUser));
	const { user: sessionUser, ready } = useSession();
	const user = ready ? toHeaderUser(normalizeUser(sessionUser)) : initial;
	const [sessionPending, setSessionPending] = useState(initialSessionStatus === "expired");

	const isLoggedIn = Boolean(user);

	const visibleNavItems = useMemo(() => getVisibleNavItems(user?.role), [user?.role]);
	const sectionNavItems = useMemo(
		() => visibleNavItems.filter((item): item is NavItem & { hash: string } => Boolean(item.hash)),
		[visibleNavItems],
	);

	const scrolledRef = useRef(false);

	// Smooth scroll-spy & scrolled-state tracking on one RAF loop
	useEffect(() => {
		let rafId = 0;
		let cachedDocHeight = 0;
		let cachedSections: Array<{ to: string; hash: string; top: number }> = [];

		const measureSections = () => {
			cachedDocHeight = document.documentElement.scrollHeight;
			if (!isHome) {
				cachedSections = [];
				return;
			}
			const scrollY = window.scrollY;
			const next: Array<{ to: string; hash: string; top: number }> = [];
			for (const item of sectionNavItems) {
				const el = document.getElementById(item.hash);
				if (!el) continue;
				next.push({
					to: item.to,
					hash: item.hash,
					top: el.getBoundingClientRect().top + scrollY,
				});
			}
			cachedSections = next;
		};

		const computeActiveSection = () => {
			rafId = 0;
			const scrollY = window.scrollY;
			const nextScrolled = scrollY > 10;
			if (nextScrolled !== scrolledRef.current) {
				scrolledRef.current = nextScrolled;
				setScrolled(nextScrolled);
			}

			if (!isHome || Date.now() < clickLockUntilRef.current) return;

			if (cachedSections.length < sectionNavItems.length) {
				measureSections();
			}

			const viewportHeight = window.innerHeight;
			const docHeight = cachedDocHeight || document.documentElement.scrollHeight;

			if (scrollY > 200 && scrollY + viewportHeight >= docHeight - 100) {
				const last = sectionNavItems[sectionNavItems.length - 1];
				if (last) {
					setActiveSectionTo((prev) => (prev === last.to ? prev : last.to));
					return;
				}
			}

			const anchorOffset = Math.min(viewportHeight * 0.34, 280);
			const scrollProbe = scrollY + anchorOffset;

			let matched = "/";
			for (const sec of cachedSections) {
				if (scrollProbe >= sec.top) {
					matched = sec.to;
				}
			}

			setActiveSectionTo((prev) => (prev === matched ? prev : matched));
		};

		const onScroll = () => {
			if (!rafId) rafId = requestAnimationFrame(computeActiveSection);
		};
		const onResize = () => {
			measureSections();
			onScroll();
		};

		measureSections();
		computeActiveSection();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onResize, { passive: true });
		const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
		ro?.observe(document.body);

		return () => {
			if (rafId) cancelAnimationFrame(rafId);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onResize);
			ro?.disconnect();
		};
	}, [isHome, sectionNavItems]);

	const handleNavClick = useCallback(
		(item: NavItem, e: MouseEvent<HTMLAnchorElement>) => {
			if (!isHome) return;
			if (item.hash || item.to === "/") {
				e.preventDefault();
				clickLockUntilRef.current = Date.now() + 700;
				setActiveSectionTo(item.to);
				scrollToHomeSection(item.hash);
				const nextUrl = item.hash ? `/#${item.hash}` : "/";
				window.history.replaceState(null, "", nextUrl);
			}
		},
		[isHome],
	);

	const activeNavTo = useMemo(
		() =>
			visibleNavItems.find((item) =>
				isNavItemActive(pathname, item.to, isHome ? activeSectionTo : null),
			)?.to ?? null,
		[visibleNavItems, pathname, isHome, activeSectionTo],
	);

	const navRef = useRef<HTMLElement | null>(null);
	const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
	const hasMeasuredRef = useRef(false);
	const [indicator, setIndicator] = useState<IndicatorStyle>({
		left: 0,
		width: 0,
		visible: false,
		animated: false,
	});

	const updateIndicator = useCallback(() => {
		if (!activeNavTo) {
			setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
			return;
		}
		const activeEl = linkRefs.current[activeNavTo];
		const navEl = navRef.current;
		if (!activeEl || !navEl) return;

		const left = activeEl.offsetLeft;
		const width = activeEl.offsetWidth;
		const shouldAnimate = hasMeasuredRef.current;
		hasMeasuredRef.current = true;

		setIndicator({
			left,
			width,
			visible: width > 0,
			animated: shouldAnimate,
		});
	}, [activeNavTo]);

	useEffect(() => {
		const rafId = requestAnimationFrame(updateIndicator);
		const navEl = navRef.current;
		const observer =
			typeof ResizeObserver !== "undefined" && navEl ? new ResizeObserver(updateIndicator) : null;
		let cancelled = false;
		if (observer && navEl) observer.observe(navEl);
		window.addEventListener("resize", updateIndicator, { passive: true });
		void document.fonts?.ready.then(() => {
			if (!cancelled) updateIndicator();
		});

		return () => {
			cancelled = true;
			cancelAnimationFrame(rafId);
			observer?.disconnect();
			window.removeEventListener("resize", updateIndicator);
		};
	}, [updateIndicator]);

	const handleLogout = async () => {
		setOpen(false);
		setSessionPending(false);
		try {
			await logout();
			queryClient.clear();
			if (pathname.startsWith("/profile") || pathname.startsWith("/admin")) {
				void navigate({ to: "/" });
			}
		} catch (err) {
			logger.error("header.logout_failed", "Logout failed", { error: err });
			toast.error("Դուրս գալու սխալ։ Խնդրում ենք փորձել կրկին։");
		}
	};

	useEffect(() => {
		if (ready) setSessionPending(false);
	}, [ready]);

	const closeMobileMenu = () => setOpen(false);

	return (
		<header
			className={`fixed top-0 left-0 w-full flex flex-col bg-white ${open ? "z-[200]" : "z-50"}`}
		>
			<div
				className={`w-full bg-white transition-[padding,box-shadow] duration-300 border-b border-slate-100 ${
					scrolled ? "py-2 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]" : "py-2.5 sm:py-3"
				}`}
			>
				<div className="w-full max-w-[1600px] mx-auto px-3 min-[361px]:px-4 sm:px-6 lg:px-8 flex items-center justify-between">
					<HeaderLogo contact={contact} initialSiteSetting={initialSiteSetting} />

					<nav ref={navRef} className="relative hidden xl:flex items-center gap-6 2xl:gap-7 h-full">
						{visibleNavItems.map((link) => (
							<NavLink
								key={link.to}
								to={link.to}
								hash={link.hash}
								label={link.label}
								isActive={link.to === activeNavTo}
								showIndicator={false}
								onClick={(e) => handleNavClick(link, e)}
								linkRef={(el) => {
									linkRefs.current[link.to] = el;
								}}
							/>
						))}
						<span
							aria-hidden="true"
							style={{
								transform: `translateX(${indicator.left}px)`,
								width: `${indicator.width}px`,
							}}
							className={`pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-primary ${
								indicator.visible ? "opacity-100" : "opacity-0"
							} ${
								indicator.animated
									? "transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
									: "transition-opacity duration-200"
							}`}
						/>
					</nav>

					<HeaderActions
						contact={contact}
						isLoggedIn={isLoggedIn}
						user={user}
						sessionPending={sessionPending}
						onLogout={handleLogout}
						onMenuOpen={() => setOpen(true)}
					/>
				</div>
			</div>

			<button
				type="button"
				aria-label="Փակել ընտրացանկը"
				className={`fixed inset-0 z-[201] bg-slate-900/80 backdrop-blur-sm transition-opacity duration-300 xl:hidden ${
					open ? "opacity-100" : "opacity-0 pointer-events-none"
				}`}
				onClick={closeMobileMenu}
			/>

			<MobileMenu
				open={open}
				onClose={closeMobileMenu}
				contact={contact}
				user={user}
				onLogout={handleLogout}
				pathname={pathname}
				activeSectionTo={isHome ? activeSectionTo : null}
				onNavClick={handleNavClick}
			/>
		</header>
	);
}
