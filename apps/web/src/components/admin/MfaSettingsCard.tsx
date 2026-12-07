import { Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { useMfaSettings } from "@/hooks/use-mfa-settings";
import { AdminCard } from "./AdminCard";
import { MfaDisabledPanel } from "./mfa/MfaDisabledPanel";
import { MfaDisablePanel } from "./mfa/MfaDisablePanel";
import { MfaEnrollPanel } from "./mfa/MfaEnrollPanel";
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

	const description = `Admin հաշվի մուտքը պաշտպանված է TOTP հավելվածի 6-նիշ կոդով։${
		status?.enabled ? " Կարգավիճակ՝ միացված։" : " Կարգավիճակ՝ անջատված։"
	}`;

	return (
		<AdminCard
			icon={ShieldCheck}
			iconClassName="bg-gradient-to-br from-sky-500 to-blue-700 shadow-lg shadow-sky-500/30"
			stripClassName="bg-gradient-to-r from-sky-500 to-blue-600 opacity-5"
			title="Երկգործոն Նույնականացում (MFA)"
			description={description}
		>
			{!status ? (
				loadError ? (
					<div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
						<span>Չհաջողվեց բեռնել MFA կարգավիճակը։</span>
						<button
							type="button"
							onClick={() => void reload()}
							className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200"
						>
							<RefreshCw className="size-3.5 shrink-0" />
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
								className="text-xs font-semibold text-slate-500 underline underline-offset-4 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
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
		</AdminCard>
	);
}
