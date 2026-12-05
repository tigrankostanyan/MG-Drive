import { Link } from "@tanstack/react-router";
import { Check, LayoutDashboard, LogIn, LogOut, Phone, UserRound, X } from "lucide-react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { useAuthModal } from "@/components/auth/auth-modal-context";
import { MobileNavItem } from "@/components/site/NavLink";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { ContactItem } from "@/lib/api/types";
import { copyToClipboard } from "@/lib/contact-actions";
import { getInitials } from "@/lib/format";
import { getVisibleNavItems, isNavItemActive, type NavItem } from "@/lib/nav-config";
import type { HeaderUser } from "./user-helpers";

export function MobileMenu({
	open,
	onClose,
	contact,
	user,
	onLogout,
	pathname,
	activeSectionTo,
	onNavClick,
}: {
	open: boolean;
	onClose: () => void;
	contact: ContactItem | null;
	user: HeaderUser | null;
	onLogout: () => void;
	pathname: string;
	activeSectionTo?: string | null;
	onNavClick?: (item: NavItem, e: MouseEvent<HTMLAnchorElement>) => void;
}) {
	const { openAuthModal } = useAuthModal();
	const isAdmin = user?.role === "admin";
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		};
	}, []);

	useEffect(() => {
		if (!open) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [open, onClose]);

	const handleCopyPhone = async () => {
		if (!contact?.phone) return;
		const ok = await copyToClipboard(contact.phone);
		if (ok) {
			setCopied(true);
			if (timerRef.current) clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => setCopied(false), 2000);
		}
	};

	return (
		<div
			className={`fixed top-0 right-0 z-[202] flex h-dvh w-[88%] max-w-[320px] sm:max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 xl:hidden ${
				open ? "translate-x-0" : "translate-x-full"
			}`}
			aria-hidden={!open}
			inert={!open}
		>
			<div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
				<span className="text-sm font-bold uppercase tracking-wider text-slate-800">Մենյու</span>
				<button
					type="button"
					onClick={onClose}
					aria-label="Փակել մենյուն"
					className="cursor-pointer rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100"
				>
					<X className="size-5" />
				</button>
			</div>

			{user && (
				<div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
					<Avatar className="size-10 shrink-0 border border-slate-200">
						{user.avatar && (
							<AvatarImage
								src={user.avatar}
								alt={user.name}
								referrerPolicy="no-referrer"
								className="object-cover"
							/>
						)}
						<AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
							{getInitials(user.name)}
						</AvatarFallback>
					</Avatar>
					<div className="min-w-0">
						<p className="truncate text-sm font-bold text-slate-900">{user.name}</p>
						<p className="truncate text-xs text-slate-400">{user.email}</p>
					</div>
				</div>
			)}

			<nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
				<p className="min-[576px]:hidden px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
					Գլխավոր էջի բաժիններ
				</p>
				{getVisibleNavItems(user?.role).map((item) => (
					<MobileNavItem
						key={item.to}
						to={item.to}
						hash={item.hash}
						label={item.label}
						isActive={isNavItemActive(pathname, item.to, activeSectionTo)}
						{...(item.hash ? {} : { className: "hidden min-[576px]:block" })}
						onClick={(e) => {
							onNavClick?.(item, e);
							onClose();
						}}
					/>
				))}
			</nav>

			<div className="space-y-3 border-t border-slate-100 px-5 py-4">
				{contact?.phone && (
					<button
						type="button"
						onClick={handleCopyPhone}
						className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary pb-1 cursor-pointer transition-colors"
						title={copied ? "Պատճենվեց" : "Սեղմեք՝ համարը պատճենելու համար"}
					>
						{copied ? (
							<Check className="size-4 text-emerald-500" />
						) : (
							<Phone className="size-4 text-primary" />
						)}
						<span>{copied ? "Պատճենվեց" : contact.phone}</span>
					</button>
				)}

				{user ? (
					<>
						<Button
							asChild
							variant="outline"
							className="hidden min-[576px]:inline-flex h-11 w-full"
						>
							<Link to="/profile" onClick={onClose}>
								<UserRound className="size-4" />
								Իմ պրոֆիլը
							</Link>
						</Button>
						<Button
							asChild
							variant="outline"
							className="hidden min-[576px]:inline-flex h-11 w-full"
						>
							<Link to="/profile" onClick={onClose}>
								<UserRound className="size-4" />
								Իմ պրոֆիլը
							</Link>
						</Button>
						{isAdmin && (
							<Button asChild variant="outline" className="h-11 w-full">
								<Link to="/admin" onClick={onClose}>
									<LayoutDashboard className="size-4" />
									Վահանակ
								</Link>
							</Button>
						)}
						<Button
							variant="danger"
							className="h-11 w-full"
							onClick={() => {
								onClose();
								onLogout();
							}}
						>
							<LogOut className="size-4" />
							Ելք
						</Button>
					</>
				) : (
					<Button
						type="button"
						className="h-11 w-full"
						onClick={() => {
							onClose();
							openAuthModal();
						}}
					>
						<LogIn className="size-4" />
						Մուտք
					</Button>
				)}
			</div>
		</div>
	);
}
