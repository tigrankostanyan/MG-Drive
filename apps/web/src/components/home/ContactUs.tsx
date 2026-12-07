import { Link } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";
import { useContactInfo } from "@/hooks/use-contact-info";
import { ContactForm } from "./contact-us/ContactForm";
import { ContactInfoPanel } from "./contact-us/ContactInfoPanel";
import { ContactMap } from "./contact-us/ContactMap";

export function ContactUs() {
	const contact = useContactInfo();

	return (
		<div id="contact" className="relative bg-white text-slate-950 overflow-hidden">
			{/* Soft branded top banner */}
			<section className="relative pt-14 pb-12 sm:pt-20 sm:pb-16 overflow-hidden bg-[linear-gradient(180deg,#dcecff_0%,#eff6ff_46%,#ffffff_100%)]">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[340px] w-[760px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.16)_0%,transparent_70%)]"
				/>

				<div className="container relative z-10 text-center">
					<h1 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-black text-slate-950 tracking-tight leading-[1.08] mb-5">
						Կապ մեզ հետ
					</h1>

					<nav aria-label="Breadcrumb" className="inline-flex justify-center">
						<ol className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-sm border border-blue-100/90 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-500 shadow-[0_6px_20px_-8px_rgba(37,99,235,0.18)]">
							<li>
								<Link
									to="/"
									className="inline-flex items-center gap-1.5 text-slate-600 hover:text-primary transition-colors"
								>
									<Home className="size-3.5 text-primary" />
									<span>Գլխավոր</span>
								</Link>
							</li>
							<li aria-hidden="true" className="text-slate-300">
								<ChevronRight className="size-3.5" />
							</li>
							<li aria-current="page" className="text-slate-900 font-bold">
								Կապ մեզ հետ
							</li>
						</ol>
					</nav>
				</div>
			</section>

			{/* Two-column info + form cards */}
			<section className="container relative z-10 pt-2 pb-6 sm:pt-4 sm:pb-10">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
					<ContactInfoPanel contact={contact} />
					<ContactForm />
				</div>
			</section>

			{/* Map section */}
			<ContactMap contact={contact} />
		</div>
	);
}
