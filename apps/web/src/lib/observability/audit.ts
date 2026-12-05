/** Audit trail for security-relevant user actions. */
import { logger } from "./logger";

/** Mirrors `REMOTE_SCOPES` in the transport so records reach the server too. */
const AUDIT_SCOPE = "audit";

export type AuditAction =
	| "auth.signin.password"
	| "auth.signin.mfa"
	| "auth.signin.google"
	| "auth.signout";

export type AuditOutcome = "success" | "failure";

/** Records one auditable action; `scope: "audit"` keeps records filterable. */
export function recordAudit(action: AuditAction, outcome: AuditOutcome): void {
	logger.info(AUDIT_SCOPE, action, { action, outcome });
}
