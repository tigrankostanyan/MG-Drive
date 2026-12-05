import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useId } from "react";

function CloudBank({ className, flipped = false }: { className?: string; flipped?: boolean }) {
	const id = useId();
	const softId = `${id}-soft`;
	const puffId = `${id}-puff`;

	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 900 300"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			className={className}
			style={flipped ? { transform: "scaleX(-1)" } : undefined}
		>
			<defs>
				<filter id={softId} x="-20%" y="-30%" width="140%" height="160%">
					<feGaussianBlur stdDeviation="16" />
				</filter>
				<filter id={puffId} x="-20%" y="-30%" width="140%" height="160%">
					<feTurbulence
						type="fractalNoise"
						baseFrequency="0.014"
						numOctaves="4"
						seed="7"
						result="noise"
					/>
					<feDisplacementMap in="SourceGraphic" in2="noise" scale="28" />
					<feGaussianBlur stdDeviation="6" />
				</filter>
			</defs>

			{/* Soft atmospheric mist base */}
			<g filter={`url(#${softId})`} opacity="0.6">
				<ellipse cx="180" cy="225" rx="170" ry="52" className="fill-background" />
				<ellipse cx="450" cy="235" rx="260" ry="60" className="fill-background" />
				<ellipse cx="730" cy="220" rx="175" ry="54" className="fill-background" />
			</g>

			{/* Fluffy displaced cloud puffs */}
			<g filter={`url(#${puffId})`}>
				<circle cx="135" cy="198" r="48" className="fill-white/75 dark:fill-slate-900/70" />
				<circle cx="215" cy="184" r="58" className="fill-white/75 dark:fill-slate-900/70" />
				<circle cx="305" cy="202" r="48" className="fill-white/65 dark:fill-slate-900/60" />
				<circle cx="400" cy="208" r="52" className="fill-white/55 dark:fill-slate-900/55" />
				<circle cx="505" cy="208" r="52" className="fill-white/55 dark:fill-slate-900/55" />
				<circle cx="605" cy="198" r="50" className="fill-white/65 dark:fill-slate-900/60" />
				<circle cx="690" cy="182" r="60" className="fill-white/75 dark:fill-slate-900/70" />
				<circle cx="770" cy="196" r="48" className="fill-white/75 dark:fill-slate-900/70" />
			</g>
		</svg>
	);
}

export function NotFoundComponent() {
	return (
		<main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background px-4 py-16 text-center">
			{/* Soft brand-blue sky glow behind the 404 */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[58%] h-[340px] w-[620px] sm:h-[420px] sm:w-[880px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.16)_0%,rgba(59,130,246,0.08)_42%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.28)_0%,rgba(59,130,246,0.10)_45%,transparent_72%)] blur-2xl"
			/>

			<div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
				{/* Giant 404 emerging from layered clouds */}
				<div className="relative flex w-full items-center justify-center pt-4 pb-10 sm:pb-14">
					{/* Back cloud layer */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-[-10%] top-[36%] z-0 opacity-65 motion-safe:animate-[cloud-drift_14s_ease-in-out_infinite]"
					>
						<CloudBank className="mx-auto w-full max-w-[920px] h-auto" />
					</div>

					{/* 404 giant typography */}
					<p
						aria-hidden="true"
						className="relative z-10 select-none font-display text-[145px] sm:text-[220px] md:text-[290px] lg:text-[340px] font-black leading-[0.88] tracking-[-0.045em] bg-gradient-to-b from-primary/90 via-blue-500/70 to-blue-300/25 dark:from-blue-400/95 dark:via-blue-500/70 dark:to-blue-800/20 bg-clip-text text-transparent"
					>
						404
					</p>

					{/* Front cloud layer softly veiling only the lower portion of 404 */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-[-14%] bottom-[-20%] sm:bottom-[-24%] z-20 opacity-70 motion-safe:animate-[cloud-drift_18s_ease-in-out_infinite_reverse]"
					>
						<CloudBank flipped className="mx-auto w-full max-w-[980px] h-auto" />
					</div>

					{/* Subtle dissolve along the very bottom edge */}
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 sm:h-20 bg-gradient-to-t from-background via-background/55 to-transparent"
					/>
				</div>

				{/* Copy & CTA */}
				<div className="relative z-40 -mt-4 sm:-mt-8 flex flex-col items-center">
					<h1 className="font-display text-2xl sm:text-3xl md:text-[38px] font-bold tracking-tight text-foreground">
						Ներողություն, այս էջը չի գտնվել
					</h1>
					<p className="mt-3 max-w-md text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
						Հարցված էջը գոյություն չունի կամ դուք չունեք դրա հասանելիությունը։
					</p>

					<div className="mt-8">
						<Link
							to="/"
							className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-blue-500 to-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(37,99,235,0.6),inset_0_1px_0_rgba(255,255,255,0.3)] transition-all duration-200 hover:from-blue-600 hover:to-primary-hover hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(37,99,235,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
						>
							<ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
							Վերադառնալ գլխավոր էջ
						</Link>
					</div>
				</div>
			</div>
		</main>
	);
}
