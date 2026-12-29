import { Download, Monitor, Share, Smartphone, X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { detectPwaPlatform, usePwaInstall } from "@/hooks/use-pwa-install";

export function PwaInstallDialog() {
	const { installGuideOpen, closeInstallGuide } = usePwaInstall();
	const platform = detectPwaPlatform();

	useEffect(() => {
		if (!installGuideOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") closeInstallGuide();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [installGuideOpen, closeInstallGuide]);

	if (!installGuideOpen || typeof document === "undefined") return null;

	return createPortal(
		<div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
			<button
				type="button"
				aria-label="Փակել տեղադրման ցուցումները"
				className="fixed inset-0 bg-black/50 backdrop-blur-xs"
				onClick={closeInstallGuide}
			/>

			<div
				role="dialog"
				aria-modal="true"
				aria-label="Տեղադրել MG Drive հավելվածը"
				className="relative w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-4"
			>
				<button
					type="button"
					onClick={closeInstallGuide}
					aria-label="Փակել"
					className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
				>
					<X className="size-4" />
				</button>

				<div className="flex items-center gap-3 pr-6">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
						<Download className="size-5" />
					</div>
					<div>
						<h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
							Տեղադրել MG Drive հավելվածը
						</h3>
						<p className="text-xs text-slate-500 dark:text-slate-400">
							Արագ մուտք անմիջապես ձեր սարքի հիմնական էկրանից
						</p>
					</div>
				</div>

				<div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
					<div
						className={`rounded-xl border p-3.5 space-y-1.5 ${
							platform === "ios"
								? "border-primary/40 bg-primary/[0.04]"
								: "border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
						}`}
					>
						<p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
							<Share className="size-4 text-primary shrink-0" />
							<span>iPhone / iPad (Safari)</span>
						</p>
						<ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
							<li>Սեղմեք ներքևի «Share» (Կիսվել) կոճակը։</li>
							<li>Ընտրեք «Add to Home Screen» (Ավելացնել էկրանին)։</li>
							<li>Սեղմեք «Add»՝ հաստատելու համար։</li>
						</ol>
					</div>

					<div
						className={`rounded-xl border p-3.5 space-y-1.5 ${
							platform === "android"
								? "border-primary/40 bg-primary/[0.04]"
								: "border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
						}`}
					>
						<p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
							<Smartphone className="size-4 text-primary shrink-0" />
							<span>Android (Chrome)</span>
						</p>
						<ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
							<li>Բացեք բրաուզերի վերին աջ մենյուն (⋮)։</li>
							<li>Ընտրեք «Install app» կամ «Add to Home screen»։</li>
						</ol>
					</div>

					<div
						className={`rounded-xl border p-3.5 space-y-1.5 ${
							platform === "desktop"
								? "border-primary/40 bg-primary/[0.04]"
								: "border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
						}`}
					>
						<p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
							<Monitor className="size-4 text-primary shrink-0" />
							<span>Համակարգիչ (Chrome / Edge)</span>
						</p>
						<ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
							<li>Սեղմեք հասցեի դաշտի աջ կողմում գտնվող տեղադրման նշանը։</li>
							<li>Կամ բրաուզերի մենյուից ընտրեք «Install MG Drive»։</li>
						</ol>
					</div>
				</div>

				<div className="flex justify-end pt-1">
					<button
						type="button"
						onClick={closeInstallGuide}
						className="rounded-xl bg-primary px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-primary/90 transition-colors cursor-pointer"
					>
						Հասկանալի է
					</button>
				</div>
			</div>
		</div>,
		document.body,
	);
}
