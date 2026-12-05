import type { MfaRequired } from "./auth-mfa";
import { request } from "./client";
import { googleAuthResponseSchema } from "./schemas";
import type { AuthResponse } from "./types";

export type GoogleLoginResult = AuthResponse | MfaRequired;

export function googleLogin(credential: string): Promise<GoogleLoginResult> {
	return request<GoogleLoginResult>(
		"/user/auth/google",
		{
			method: "POST",
			body: JSON.stringify({ credential }),
		},
		googleAuthResponseSchema,
	);
}

export function googleLoginWithCode(code: string): Promise<GoogleLoginResult> {
	return request<GoogleLoginResult>(
		"/user/auth/google",
		{
			method: "POST",
			body: JSON.stringify({ code }),
		},
		googleAuthResponseSchema,
	);
}
