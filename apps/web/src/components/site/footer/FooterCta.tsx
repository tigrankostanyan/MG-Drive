import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useAuthModal } from "@/components/auth/auth-modal-context";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";

export function FooterCta() {
	const { user } = useSession();
	const { openAuthModal } = useAuthModal();

	return (
		<div className="relative w-full py-16 sm:py-20 overflow-hidden bg-white border-t border-slate-200/80">
			<div className="pointer-events-none absolute -right-20 -bottom-24 w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.08)_0%,transparent_68%)]" />

			<div className="container relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 py-2">
				<div className="flex flex-col text-slate-950 text-center md:text-left">
					<h2 className="font-display text-2xl sm:text-3xl lg:text-4xl 2xl:text-[42px] font-black tracking-tight leading-[1.12] mb-2.5 text-slate-950">
						<span className="block">Պատրա՞ստ եք սկսել</span>
						<span className="block text-primary">ձեր վարորդական ուղին</span>
					</h2>
					<p className="text-slate-600 text-base sm:text-lg 2xl:text-xl max-w-xl 2xl:max-w-2xl font-medium">
						Կատարեք առաջին քայլը դեպի վստահ վարում։ Գրանցվեք այսօր։
					</p>
				</div>
				{user ? (
					<Button
						asChild
						size="lg"
						className="shrink-0 gap-3.5 group rounded-full font-bold uppercase tracking-wider bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30 cursor-pointer"
					>
						<Link to="/tests">
							<span>Սկսել հիմա</span>
							<div className="size-6 rounded-full bg-white/20 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-1 shrink-0">
								<ArrowRight className="size-3.5" />
							</div>
						</Link>
					</Button>
				) : (
					<Button
						type="button"
						size="lg"
						onClick={openAuthModal}
						className="shrink-0 gap-3.5 group rounded-full font-bold uppercase tracking-wider bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30 cursor-pointer"
					>
						<span>Սկսել հիմա</span>
						<div className="size-6 rounded-full bg-white/20 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-1 shrink-0">
							<ArrowRight className="size-3.5" />
						</div>
					</Button>
				)}
			</div>
		</div>
	);
}
