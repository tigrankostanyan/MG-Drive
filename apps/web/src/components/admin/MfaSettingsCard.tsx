import { Loader2, RefreshCw } from "lucide-react";
import { useMfaSettings } from "@/hooks/use-mfa-settings";
import { MfaDisabledPanel } from "./mfa/MfaDisabledPanel";
import { MfaDisablePanel } from "./mfa/MfaDisablePanel";
import { MfaEnrollPanel } from "./mfa/MfaEnrollPanel";
import { MfaHeader } from "./mfa/MfaHeader";
import { MfaRecoveryCodes } from "./mfa/MfaRecoveryCodes";

export function MfaSettingsCard() {
	const {
		status,
		loadError,
		reload,
		pendingEnrollment,
		recoveryCodes,
		dismissRecoveryCodes,
		code,
		setCode,
		password,
		setPassword,
		busy,
		copy,
		handleEnroll,
		handleVerify,
		handleDisable,
		cancelEnrollment,
	} = useMfaSettings();

	return (
		<div className="relative overflow-hidden flex flex-col h-full rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/40 dark:border-slate-800 dark:bg-[#0B0F17] dark:shadow-none">
			<div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-sky-500 to-blue-600 opacity-5" />
			<div className="relative p-6 md:p-8 flex flex-col flex-1">
				<MfaHeader status={status} />

				{!status ? (
					loadError ? (
						<div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
							<span>Չհաջողվեց բեռնել MFA կարգավիճակը։</span>
							<button
								type="button"
								onClick={() => void reload()}
								className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200"
							>
								<RefreshCw className="size-3.5" />
								Կրկնել
							</button>
						</div>
					) : (
						<div className="flex items-center gap-3 text-sm text-slate-500">
							<Loader2 className="size-4 animate-spin" />
							Կարգավիճակը բեռնվում է...
						</div>
					)
				) : status.enabled ? (
					<div className="space-y-5">
						{recoveryCodes && recoveryCodes.length > 0 && (
							<div className="space-y-2">
								<MfaRecoveryCodes codes={recoveryCodes} onCopy={copy} />
								<button
									type="button"
									onClick={dismissRecoveryCodes}
									className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline underline-offset-4 dark:text-slate-400 dark:hover:text-slate-200"
								>
									Պահպանել եմ կոդերը, փակել
								</button>
							</div>
						)}
						<MfaDisablePanel
							password={password}
							code={code}
							busy={busy}
							enrolledAt={status.enrolledAt}
							onPasswordChange={setPassword}
							onCodeChange={setCode}
							onDisable={handleDisable}
						/>
					</div>
				) : pendingEnrollment ? (
					<MfaEnrollPanel
						secret={pendingEnrollment.secret}
						code={code}
						busy={busy}
						onCodeChange={setCode}
						onVerify={handleVerify}
						onCancel={cancelEnrollment}
						onCopy={copy}
					/>
				) : (
					<MfaDisabledPanel
						recoveryCodes={recoveryCodes}
						busy={busy}
						onEnroll={handleEnroll}
						onCopy={copy}
					/>
				)}
			</div>
		</div>
	);
}
