import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useContactInfo } from "@/hooks/use-contact-info";
import { safeTelHref } from "@/lib/safe-url";

export function AccessLockedBanner({ kind }: { kind: "groups" | "tests" }) {
	const contact = useContactInfo();
	const tel = safeTelHref(contact?.phone);
	const contentLabel = kind === "groups" ? "խմբերի հարցերը" : "քննական թեստերը";

	return (
		<div className="rounded-2xl border border-amber-200/80 bg-amber-50/80 dark:border-amber-800/60 dark:bg-amber-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
			<div className="flex items-start gap-3.5">
				<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
					<Lock className="size-5" />
				</div>
				<div className="space-y-1">
					<p className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white">
						Հասանելիությունը դեռ ակտիվացված չէ
					</p>
					<p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
						Կարող եք ծանոթանալ բոլոր բաժիններին։ Ամբողջական {contentLabel} բացելու համար ընտրեք
						դասընթացի փաթեթ կամ կապվեք մեզ հետ՝ հասանելիություն ստանալու համար։
					</p>
				</div>
			</div>
			<div className="flex flex-wrap items-center gap-2.5 shrink-0">
				{tel && contact?.phone && (
					<Button asChild variant="outline" size="sm" className="rounded-full gap-1.5">
						<a href={tel}>
							<Phone className="size-3.5" />
							<span>{contact.phone}</span>
						</a>
					</Button>
				)}
				<Button asChild size="sm" className="rounded-full gap-1.5">
					<Link to="/" hash="contact">
						<span>Կապվել մեզ հետ</span>
						<ArrowRight className="size-3.5" />
					</Link>
				</Button>
			</div>
		</div>
	);
}

export function AccessRequiredModal({
	open,
	onOpenChange,
	kind,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	kind: "groups" | "tests";
}) {
	const contact = useContactInfo();
	const tel = safeTelHref(contact?.phone);
	const titleText = kind === "groups" ? "Խումբը փակ է" : "Թեստը փակ է";
	const bodyText =
		kind === "groups"
			? "Այս խմբի հարցերն ու բացատրությունները հասանելի են միայն ակտիվ փաթեթ կամ հասանելիություն ունեցող ուսանողներին։"
			: "Այս քննական թեստը հասանելի է միայն ակտիվ փաթեթ կամ հասանելիություն ունեցող ուսանողներին։";

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md rounded-2xl">
				<DialogHeader className="items-center text-center sm:items-center sm:text-center space-y-3">
					<div className="flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
						<Lock className="size-6" />
					</div>
					<DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
						{titleText}
					</DialogTitle>
					<DialogDescription className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
						{bodyText} Ընտրեք համապատասխան փաթեթը կամ կապվեք մեր թիմի հետ՝ հասանելիությունն
						ակտիվացնելու համար։
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className="flex-col sm:flex-col gap-2.5 pt-2">
					<Button asChild className="w-full rounded-full gap-2">
						<Link to="/" hash="contact" onClick={() => onOpenChange(false)}>
							<span>Կապվել մեզ հետ</span>
							<ArrowRight className="size-4" />
						</Link>
					</Button>
					{tel && contact?.phone && (
						<Button asChild variant="outline" className="w-full rounded-full gap-2">
							<a href={tel}>
								<Phone className="size-4" />
								<span>Զանգահարել՝ {contact.phone}</span>
							</a>
						</Button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
