import { useState } from "react";
import { logout } from "@/lib/api/auth";
import { logError } from "@/lib/error-logger";
import { recordAudit } from "@/lib/observability/audit";

/** Shared logout flow for the admin shell. */
export function useLogout() {
	const [isLoggingOut, setIsLoggingOut] = useState(false);

	const handleLogout = async () => {
		if (isLoggingOut) return;
		setIsLoggingOut(true);
		try {
			await logout();
			recordAudit("auth.signout", "success");
		} catch (err) {
			recordAudit("auth.signout", "failure");
			logError(err, { scope: "auth.signout" });
		} finally {
			window.location.href = "/";
		}
	};

	return { isLoggingOut, handleLogout };
}
