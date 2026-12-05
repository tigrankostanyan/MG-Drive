import { Link } from "@tanstack/react-router";

export function FooterBottom() {
	return (
		<div className="bg-slate-950 border-t border-white/10 pt-6 pb-28 min-[576px]:py-6">
			<div className="container relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
				<p className="text-xs text-slate-400 text-center md:text-left" suppressHydrationWarning>
					&copy; {new Date().getFullYear()} MG Drive. Բոլոր իրավունքները պաշտպանված են։
				</p>
				<p className="text-xs text-slate-400 text-center">
					Կայքը պատրաստված է{" "}
					<a
						href="https://www.myitsoft.com/"
						target="_blank"
						rel="noopener noreferrer"
						className="font-bold text-blue-400 hover:text-blue-300 transition-colors"
					>
						MyITSoft
					</a>
					-ի կողմից
				</p>
				<div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-400 text-center md:pr-20">
					<Link to="/privacy" className="hover:text-white transition-colors">
						Գաղտնիության քաղաքականություն
					</Link>
					<span className="text-white/20">|</span>
					<Link to="/privacy" className="hover:text-white transition-colors">
						Օգտագործման պայմաններ
					</Link>
				</div>
			</div>
		</div>
	);
}
