import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, ClipboardCheck, Home, Phone, UserRound } from "lucide-react";
import { type ComponentType, type MouseEvent, useEffect, useState } from "react";
import { useAuthModal } from "@/components/auth/auth-modal-context";
import { useSession } from "@/hooks/use-session";
import { scrollToHomeSection } from "@/lib/nav-config";
import { cn } from "@/lib/utils";

interface BottomNavItem {
	id: string;
	to: string;
	label: string;
	icon: ComponentType<{ className?: string; strokeWidth?: number }>;
	requiresAuth?: boolean;
	match: (pathname: string) => boolean;
}

const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
	{
		id: "home",
		to: "/",
		label: "Գլխավոր",
		icon: Home,
		match: (p) => p === "/" || p === "",
	},
	{
		id: "groups",
		to: "/groups",
		label: "Խմբեր",
		icon: BookOpen,
		match: (p) => p === "/groups" || p.startsWith("/groups/"),
	},
	{
		id: "tests",
		to: "/tests",
		label: "Թեստեր",
		icon: ClipboardCheck,
		match: (p) => p === "/tests" || p.startsWith("/tests/"),
	},
	{
		id: "contact",
		to: "/contact",
		label: "Կապ",
		icon: Phone,
		match: (p) => p === "/contact",
	},
	{
		id: "profile",
		to: "/profile",
		label: "Պրոֆիլ",
		icon: UserRound,
		requiresAuth: true,
		match: (p) => p === "/profile" || p.startsWith("/profile/"),
	},
];

const BAR_HEIGHT = 64;
const CIRCLE_SIZE = 46;
const SVG_WIDTH = 960;
const NOTCH_CENTER = SVG_WIDTH / 2;
const NOTCH_DEPTH = 28;
const HALF_SPAN = 44;

const STATIC_NOTCH_PATH = [
	`M 0 ${BAR_HEIGHT}`,
	"L 0 0",
	`L ${NOTCH_CENTER - HALF_SPAN} 0`,
	`C ${NOTCH_CENTER - 25} 0 ${NOTCH_CENTER - 22} ${NOTCH_DEPTH} ${NOTCH_CENTER} ${NOTCH_DEPTH}`,
	`C ${NOTCH_CENTER + 22} ${NOTCH_DEPTH} ${NOTCH_CENTER + 25} 0 ${NOTCH_CENTER + HALF_SPAN} 0`,
	`L ${SVG_WIDTH} 0`,
	`L ${SVG_WIDTH} ${BAR_HEIGHT}`,
	"Z",
].join(" ");

export function MobileBottomNav() {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const cleanPath = pathname.replace(/\/$/, "") || "/";
	const routeActiveIndex = BOTTOM_NAV_ITEMS.findIndex((item) => item.match(cleanPath));

	const [pending, setPending] = useState<{ targetPath: string; index: number } | null>(null);

	useEffect(() => {
		if (!pending) return;
		if (cleanPath === pending.targetPath || routeActiveIndex === pending.index) {
			setPending(null);
			return;
		}
		const timeoutId = window.setTimeout(() => setPending(null), 2500);
		return () => window.clearTimeout(timeoutId);
	}, [cleanPath, routeActiveIndex, pending]);

	const activeIndex = pending ? pending.index : routeActiveIndex;

	const { user } = useSession();
	const { openAuthModal } = useAuthModal();

	const handleItemClick = (item: BottomNavItem, idx: number, e: MouseEvent<HTMLAnchorElement>) => {
		if (item.requiresAuth && !user) {
			e.preventDefault();
			openAuthModal();
			return;
		}
		if (item.to === "/" && cleanPath === "/") {
			e.preventDefault();
			scrollToHomeSection(undefined);
			window.history.replaceState(null, "", "/");
			return;
		}
		if (idx !== activeIndex) {
			setPending({ targetPath: item.to, index: idx });
		}
	};

	const hasActive = activeIndex >= 0;
	const translatePercent = hasActive ? activeIndex * 20 + 10 : 10;
	const glideStyle = {
		transform: `translate3d(${translatePercent}%, 0, 0)`,
	};

	return (
		<nav
			aria-label="Հիմնական նավիգացիա"
			style={{ transform: "translateZ(0)", contain: "layout style" }}
			className="min-[576px]:hidden fixed inset-x-0 bottom-0 z-[58] pointer-events-none px-2 min-[340px]:px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
		>
			<div
				className="relative mx-auto w-full max-w-[430px] pointer-events-auto select-none"
				style={{ height: `${BAR_HEIGHT}px` }}
			>
				{/* Bar surface with GPU-composited sliding notch */}
				<div
					aria-hidden="true"
					className={cn(
						"pointer-events-none absolute inset-0 overflow-hidden rounded-t-[20px] rounded-b-[18px]",
						"shadow-[0_10px_24px_-4px_rgba(15,23,42,0.14),0_3px_8px_-2px_rgba(15,23,42,0.07)]",
						!hasActive && "bg-white ring-1 ring-slate-900/[0.06]",
					)}
				>
					{hasActive && (
						<div
							style={glideStyle}
							className="h-full w-full will-change-transform [backface-visibility:hidden] transition-transform duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
						>
							<svg
								aria-hidden="true"
								width={SVG_WIDTH}
								height={BAR_HEIGHT}
								viewBox={`0 0 ${SVG_WIDTH} ${BAR_HEIGHT}`}
								className="absolute top-0 h-full max-w-none [transform:translateZ(0)]"
								style={{ left: `${-NOTCH_CENTER}px`, width: `${SVG_WIDTH}px` }}
							>
								<path
									d={STATIC_NOTCH_PATH}
									fill="#ffffff"
									stroke="rgba(15, 23, 42, 0.07)"
									strokeWidth="1"
								/>
							</svg>
						</div>
					)}
				</div>

				{/* 5-column nav items */}
				<div className="relative z-10 grid h-full grid-cols-5 items-end">
					{BOTTOM_NAV_ITEMS.map((item, idx) => {
						const Icon = item.icon;
						const isActive = idx === activeIndex;

						return (
							<Link
								key={item.id}
								to={item.to}
								preload="intent"
								onClick={(e) => handleItemClick(item, idx, e)}
								aria-current={isActive ? "page" : undefined}
								className="group relative flex h-full flex-col items-center justify-end pb-2.5 touch-manipulation outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 focus-visible:ring-0 [-webkit-tap-highlight-color:transparent]"
							>
								<span
									aria-hidden="true"
									className={cn(
										"pointer-events-none absolute inset-x-1.5 inset-y-1.5 rounded-2xl bg-slate-900/0 transition-colors duration-100",
										!isActive && "group-active:bg-slate-900/[0.06]",
									)}
								/>
								<span
									aria-hidden="true"
									className={cn(
										"mb-1.5 flex items-center justify-center text-slate-600 will-change-[transform,opacity] motion-reduce:transition-none",
										isActive
											? "opacity-0 scale-50 -translate-y-1.5 transition-[opacity,transform] duration-[140ms] ease-in"
											: "opacity-100 scale-100 translate-y-0 transition-[opacity,transform] duration-[220ms] delay-[60ms] ease-out group-active:scale-90 group-active:text-primary",
									)}
								>
									<Icon className="size-[21px]" strokeWidth={1.85} />
								</span>
								<span
									className={cn(
										"max-w-full truncate px-0.5 text-[10px] min-[340px]:text-[11px] font-semibold leading-none tracking-[-0.01em] transition-colors duration-200",
										isActive ? "text-slate-900" : "text-slate-500 group-active:text-slate-800",
									)}
								>
									{item.label}
								</span>
							</Link>
						);
					})}
				</div>

				{/* Active tab floating circle with embedded white icons (never detaches from circle) */}
				<div
					aria-hidden="true"
					style={glideStyle}
					className={cn(
						"pointer-events-none absolute inset-x-0 top-0 z-20 will-change-transform [backface-visibility:hidden] transition-[transform,opacity] duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
						hasActive ? "opacity-100" : "opacity-0",
					)}
				>
					<div
						style={{
							width: `${CIRCLE_SIZE}px`,
							height: `${CIRCLE_SIZE}px`,
							left: `${-CIRCLE_SIZE / 2}px`,
							top: `${-CIRCLE_SIZE / 2 - 2}px`,
						}}
						className="relative flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-primary to-blue-700 text-white shadow-[0_8px_20px_rgba(37,99,235,0.34),0_2px_6px_rgba(37,99,235,0.2)]"
					>
						{BOTTOM_NAV_ITEMS.map((item, idx) => {
							const Icon = item.icon;
							const isActive = idx === activeIndex;
							return (
								<span
									key={item.id}
									className={cn(
										"absolute inset-0 flex items-center justify-center will-change-[transform,opacity] motion-reduce:transition-none",
										isActive
											? "opacity-100 scale-100 transition-[opacity,transform] duration-[200ms] delay-[30ms] ease-out"
											: "opacity-0 scale-75 transition-[opacity,transform] duration-[120ms] ease-in",
									)}
								>
									<Icon className="size-[21px]" strokeWidth={2.15} />
								</span>
							);
						})}
					</div>
				</div>
			</div>
		</nav>
	);
}
