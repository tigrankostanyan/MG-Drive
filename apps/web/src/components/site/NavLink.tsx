import { Link } from "@tanstack/react-router";
import type { MouseEvent, Ref } from "react";
import { cn } from "@/lib/utils";

export interface NavLinkProps {
	to: string;
	hash?: string | undefined;
	label: string;
	isActive: boolean;
	className?: string;
	onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
	/** Set false when the parent nav renders a shared sliding active indicator. */
	showIndicator?: boolean;
	linkRef?: Ref<HTMLAnchorElement>;
}

export function NavLink({
	to,
	hash,
	label,
	isActive,
	className,
	onClick,
	showIndicator = true,
	linkRef,
}: NavLinkProps) {
	const routeTo = hash ? "/" : to;

	return (
		<Link
			ref={linkRef}
			to={routeTo}
			{...(hash ? { hash } : {})}
			onClick={onClick}
			className={cn(
				"relative py-3.5 text-[13px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors group rounded-md outline-none border-0 select-none",
				isActive ? "text-primary" : "text-slate-700 hover:text-primary",
				className,
			)}
		>
			<span>{label}</span>
			{showIndicator && isActive && (
				<span className="absolute bottom-0 left-0 w-full h-[2.5px] rounded-full bg-primary" />
			)}
			{!isActive && (
				<span className="absolute bottom-0 left-0 w-full h-[2.5px] rounded-full bg-primary/35 scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out" />
			)}
		</Link>
	);
}

export function MobileNavItem({ to, hash, label, isActive, className, onClick }: NavLinkProps) {
	const routeTo = hash ? "/" : to;

	return (
		<Link
			to={routeTo}
			{...(hash ? { hash } : {})}
			onClick={onClick}
			className={cn(
				"px-4 py-3.5 text-[14px] font-bold uppercase tracking-wider rounded-lg transition-colors outline-none border-0 select-none",
				isActive ? "bg-primary/10 text-primary font-black" : "text-slate-700 hover:bg-slate-50",
				className,
			)}
		>
			{label}
		</Link>
	);
}
