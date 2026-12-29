import { useGoogleLogin } from "@react-oauth/google";
import { KeyRound, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { googleLoginWithCode } from "@/lib/api/auth";
import { completeMfaChallenge } from "@/lib/api/auth-mfa";
import { invalidateCsrfCache } from "@/lib/api/csrf";
import { friendlyError } from "@/lib/auth-errors";
import { setSessionUser } from "@/lib/auth-session";
import { notify } from "@/lib/notify";
import { recordAudit } from "@/lib/observability/audit";
import { logger } from "@/lib/observability/logger";
import { useAuthModal } from "./auth-modal-context";
import { useModalA11y } from "./use-modal-a11y";

export function AuthModal() {
	const { isOpen, pendingMfaToken, closeAuthModal } = useAuthModal();
	const [loading, setLoading] = useState(false);
	const [mfaToken, setMfaToken] = useState<string | null>(null);
	const [mfaCode, setMfaCode] = useState("");
	const [useRecovery, setUseRecovery] = useState(false);
	const dialogRef = useRef<HTMLDivElement | null>(null);

	// Surface login failures as a toast instead of an inline form notice.
	const setError = (message: string) => {
		if (message) notify.error(message);
	};

	// Sync MFA handoff (e.g. from Google One Tap) or reset state when modal closes
	useEffect(() => {
		if (!isOpen) {
			setLoading(false);
			setMfaToken(null);
			setMfaCode("");
			setUseRecovery(false);
		} else if (pendingMfaToken) {
			setMfaToken(pendingMfaToken);
			setMfaCode("");
			setUseRecovery(false);
		}
	}, [isOpen, pendingMfaToken]);

	useModalA11y({ isOpen, onClose: closeAuthModal, dialogRef });

	const handleGoogleCodeSuccess = async (code: string) => {
		if (!code) {
			setError("Google-ից նույնականացման տվյալներ չեն ստացվել։");
			return;
		}
		setLoading(true);
		try {
			const authResp = await googleLoginWithCode(code);
			if ("mfaToken" in authResp && authResp.status === "mfa_required") {
				setMfaToken(authResp.mfaToken);
				setMfaCode("");
				setUseRecovery(false);
				return;
			}
			setSessionUser(authResp.user);
			recordAudit("auth.signin.google", "success");
			notify.success("Բարի գալուստ", `${authResp.user.name || "Օգտատեր"}`);
			closeAuthModal();
		} catch (err: unknown) {
			recordAudit("auth.signin.google", "failure");
			const errorMsg = friendlyError(err) || "Google-ով մուտքը ձախողվեց։ Կրկին փորձեք։";
			setError(errorMsg);
			if (String(err).toLowerCase().includes("csrf")) {
				invalidateCsrfCache();
				setTimeout(() => {
					window.location.reload();
				}, 1500);
			}
		} finally {
			setLoading(false);
		}
	};

	const handleGoogleError = (err?: { error?: string; error_description?: string }) => {
		const code = err?.error?.toLowerCase() ?? "";
		const desc = err?.error_description?.toLowerCase() ?? "";
		const origin = typeof window !== "undefined" ? window.location.origin : "";
		if (
			code.includes("origin_mismatch") ||
			desc.includes("origin_mismatch") ||
			code.includes("redirect_uri_mismatch") ||
			desc.includes("redirect_uri_mismatch")
		) {
			logger.warn("auth.google.origin_mismatch", "Google OAuth origin mismatch", {
				origin,
				error: err?.error,
			});
			recordAudit("auth.signin.google", "failure");
			setError(
				"Google մուտքի դոմենը չի համապատասխանում կարգավորումներին։ Խնդրում ենք մուտք գործել պաշտոնական HTTPS հասցեով։",
			);
			return;
		}
		recordAudit("auth.signin.google", "failure");
		setError("Google-ով մուտքը ձախողվեց։ Խնդրում ենք կրկին փորձել։");
	};

	const triggerGoogleLogin = useGoogleLogin({
		flow: "auth-code",
		onSuccess: (response) => {
			void handleGoogleCodeSuccess(response.code);
		},
		onError: (errorResponse) => handleGoogleError(errorResponse),
		onNonOAuthError: (err) => {
			if (err.type !== "popup_closed") {
				handleGoogleError({ error: err.type });
			}
		},
	});

	if (!isOpen) return null;

	const handleMfaSubmit = async (e: FormEvent) => {
		e.preventDefault();
		const trimmed = mfaCode.trim();
		if (!mfaToken || !trimmed) {
			setError(useRecovery ? "Մուտքագրեք վերականգնման կոդը։" : "Մուտքագրեք 6-նիշանոց կոդը։");
			return;
		}
		setLoading(true);
		try {
			const payload = useRecovery
				? { mfaToken, recoveryCode: trimmed }
				: { mfaToken, token: trimmed };
			const authResp = await completeMfaChallenge(payload);
			recordAudit("auth.signin.mfa", "success");
			notify.success("Բարի գալուստ", `${authResp.user.name || "Օգտատեր"}`);
			closeAuthModal();
		} catch (err: unknown) {
			recordAudit("auth.signin.mfa", "failure");
			const errorMsg = friendlyError(err) || "Անվտանգության կոդը սխալ է կամ ժամկետանց։";
			setError(errorMsg);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div
			className="fixed inset-0 z-[999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
			onMouseDown={closeAuthModal}
		>
			<div
				ref={dialogRef}
				role="dialog"
				aria-modal="true"
				aria-label="Մուտք հաշիվ"
				className="w-full max-w-[420px] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col gap-5 p-4 min-[360px]:p-6 sm:p-7 relative animate-in zoom-in-95 duration-200"
				onMouseDown={(e) => e.stopPropagation()}
			>
				<button
					type="button"
					onClick={closeAuthModal}
					aria-label="Փակել"
					className="absolute top-4.5 right-4.5 rounded-full p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-all outline-none cursor-pointer"
				>
					<X className="h-4 w-4" />
				</button>

				{mfaToken ? (
					<form onSubmit={handleMfaSubmit} className="space-y-4">
						<div className="text-center space-y-2">
							<div className="inline-flex items-center gap-1.5 rounded-full bg-blue-700/10 px-3 py-1 text-blue-700">
								<KeyRound className="size-3.5" />
								<span className="text-[11px] font-bold tracking-wider uppercase">
									ԵՐԿՔԱՅԼ ՀԱՍՏԱՏՈՒՄ (2FA)
								</span>
							</div>

							<h2 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white text-center">
								Հաստատման կոդ
							</h2>

							<p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed text-center max-w-[330px] mx-auto">
								{useRecovery
									? "Մուտքագրեք ձեր մեկանգամյա վերականգնման կոդերից մեկը։"
									: "Մուտքագրեք Authenticator հավելվածի 6-նիշանոց կոդը։"}
							</p>
						</div>

						<input
							type="text"
							inputMode={useRecovery ? "text" : "numeric"}
							autoComplete="one-time-code"
							value={mfaCode}
							onChange={(e) => setMfaCode(e.target.value)}
							placeholder={useRecovery ? "XXXX-XXXX" : "000000"}
							disabled={loading}
							className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-center text-lg font-mono tracking-widest text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
						/>

						<button
							type="submit"
							disabled={loading || !mfaCode.trim()}
							className="w-full rounded-full bg-primary py-3 text-sm font-bold text-white hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
						>
							{loading ? (
								<>
									<Loader2 className="size-4 animate-spin" />
									<span>Ստուգվում է...</span>
								</>
							) : (
								<span>Հաստատել մուտքը</span>
							)}
						</button>

						<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
							<button
								type="button"
								onClick={() => {
									setUseRecovery((prev) => !prev);
									setMfaCode("");
								}}
								className="underline underline-offset-2 hover:text-slate-900 dark:hover:text-white cursor-pointer"
							>
								{useRecovery ? "Օգտագործել 6-նիշանոց կոդ" : "Օգտագործել վերականգնման կոդ"}
							</button>
							<button
								type="button"
								onClick={() => {
									setMfaToken(null);
									setMfaCode("");
									setUseRecovery(false);
								}}
								className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
							>
								Հետ գնալ
							</button>
						</div>
					</form>
				) : (
					<>
						<div className="text-center space-y-2">
							<div className="inline-flex items-center gap-1.5 rounded-full bg-blue-700/10 px-3 py-1 text-blue-700">
								<Sparkles className="size-3.5" />
								<span className="text-[11px] font-bold tracking-wider uppercase">
									ՈՒՍՈՒՄՆԱԿԱՆ ՀԱՐԹԱԿ
								</span>
							</div>

							<h2 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white text-center">
								Մուտք հաշիվ
							</h2>

							<p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed text-center max-w-[330px] mx-auto">
								Մուտք գործեք համակարգ՝ քննական թեստերին, տեսական խմբերին և ձեր առաջընթացին
								հասանելիություն ստանալու համար։
							</p>
						</div>

						<div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 p-3.5 text-left space-y-2">
							<div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
								<div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
									<ShieldCheck className="size-3.5" />
								</div>
								<span>Արագ և ապահով գրանցում Google հաշվով</span>
							</div>
							<div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
								<div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
									<ShieldCheck className="size-3.5" />
								</div>
								<span>Պաշտոնական քննական թեստեր և խմբեր</span>
							</div>
						</div>

						<div className="flex flex-col items-center justify-center pt-1 min-h-[48px]">
							{loading ? (
								<div className="flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-primary">
									<Loader2 className="size-4.5 animate-spin" />
									<span>Մուտք է կատարվում...</span>
								</div>
							) : (
								<button
									type="button"
									onClick={() => triggerGoogleLogin()}
									className="group relative flex h-12 w-full max-w-[340px] items-center justify-center gap-2.5 sm:gap-3 overflow-hidden rounded-full border border-slate-400/80 bg-white px-4 sm:px-6 text-sm sm:text-[15px] font-semibold tracking-[-0.01em] text-slate-900 shadow-xs transition-all duration-200 ease-out hover:border-slate-500 hover:bg-slate-50/70 hover:shadow-md active:scale-[0.965] active:shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-slate-500 dark:hover:bg-slate-800/80 cursor-pointer select-none"
								>
									<span
										aria-hidden="true"
										className="pointer-events-none absolute inset-0 -translate-x-[135%] skew-x-[-24deg] bg-[linear-gradient(110deg,transparent_20%,rgba(59,130,246,0.14)_45%,rgba(255,255,255,0.92)_50%,rgba(59,130,246,0.12)_55%,transparent_80%)] transition-transform duration-700 ease-out group-hover:translate-x-[135%] dark:bg-[linear-gradient(110deg,transparent_20%,rgba(255,255,255,0.18)_50%,transparent_80%)]"
									/>
									<svg
										aria-hidden="true"
										viewBox="0 0 24 24"
										className="relative z-10 size-5 shrink-0"
									>
										<path
											fill="#4285F4"
											d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
										/>
										<path
											fill="#34A853"
											d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
										/>
										<path
											fill="#FBBC05"
											d="M5.28 14.29A7.21 7.21 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09Z"
										/>
										<path
											fill="#EA4335"
											d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96Z"
										/>
									</svg>
									<span className="relative z-10">Շարունակել Google-ով</span>
								</button>
							)}
						</div>

						<p className="text-[11px] text-slate-600 dark:text-slate-400 text-center leading-normal">
							Մուտք գործելով՝ դուք ընդունում եք մեր{" "}
							<a
								href="/privacy"
								onClick={closeAuthModal}
								className="underline underline-offset-2 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
							>
								օգտագործման պայմանները
							</a>
							:
						</p>
					</>
				)}
			</div>
		</div>
	);
}
