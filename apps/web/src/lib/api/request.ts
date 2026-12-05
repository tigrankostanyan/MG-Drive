import type { z } from "zod";
import { clearSessionUser } from "../auth-session";
import { notify } from "../notify";
import { disconnectSessionSSE } from "../sse-client";
import { ApiError, BASE, type ErrorBody } from "./client-base";
import { fetchCsrfToken, invalidateCsrfCache } from "./csrf";
import { parseErrorBody, parseJson } from "./schemas";
import { getSsrContext } from "./ssr-context";

const HTTP_UNAUTHORIZED = 401;
const HTTP_NO_CONTENT = 204;
const KICK_DEDUPE_MS = 3_000;
const REQUEST_TIMEOUT_MS = 30_000;
const NETWORK_ERROR_STATUS = 0;

const SESSION_CLEAR_CODES = new Set([
	"TOKEN_EXPIRED",
	"kicked_out",
	"session_invalidated",
	"session_expired",
	"session_not_found",
	"user_not_found",
	"sig_mismatch",
	"fingerprint_mismatch",
	"account_suspended",
]);

const lastKickByWindow = new WeakMap<object, number>();

function connectionErrorMessage(timedOut: boolean): string {
	if (typeof navigator !== "undefined" && navigator.onLine === false) {
		return "Ինտերնետ կապ չկա։ Ստուգեք կապը և փորձեք կրկին։";
	}
	return timedOut
		? "Սպասման ժամկետը լրացավ։ Խնդրում ենք փորձել կրկին։"
		: "Չհաջողվեց կապվել սերվերի հետ։ Խնդրում ենք փորձել կրկին։";
}

function tryParseErrorBody(raw: string): ErrorBody | null {
	try {
		return parseErrorBody(JSON.parse(raw));
	} catch {
		return null;
	}
}

function extractFailureCode(failure: ErrorBody | null): string | undefined {
	if (!failure) return undefined;
	if (typeof failure.code === "string" && failure.code) return failure.code;
	if (typeof failure.error === "string" && failure.error) return failure.error;
	return undefined;
}

function isAbortError(err: unknown): boolean {
	if (err instanceof Error && err.name === "AbortError") return true;
	if (err instanceof DOMException && err.name === "AbortError") return true;
	return false;
}

export function request<T>(url: string, opts?: RequestInit, schema?: z.ZodType): Promise<T> {
	return send<T>(url, opts, schema, false);
}

async function send<T>(
	url: string,
	opts: RequestInit | undefined,
	schema: z.ZodType | undefined,
	isRetry: boolean,
): Promise<T> {
	const method = (opts?.method ?? "GET").toUpperCase();
	const isMutating = !["GET", "HEAD", "OPTIONS"].includes(method);
	const isClient = typeof window !== "undefined";
	const authHeaders: Record<string, string> = {};
	let fetchUrl = `${BASE}${url}`;
	if (!isClient) {
		const ssr = await getSsrContext();
		if (!ssr.apiBase) {
			throw new ApiError("API backend is not configured", 503);
		}
		if (ssr.cookie) authHeaders["Cookie"] = ssr.cookie;
		if (ssr.userAgent) authHeaders["User-Agent"] = ssr.userAgent;
		if (ssr.forwardedFor) authHeaders["X-Forwarded-For"] = ssr.forwardedFor;
		if (ssr.realIp) authHeaders["X-Real-IP"] = ssr.realIp;
		fetchUrl = `${ssr.apiBase}${fetchUrl}`;
	}
	if (isMutating && isClient) {
		try {
			const csrf = await fetchCsrfToken();
			if (csrf) authHeaders["x-csrf-token"] = csrf;
		} catch {
			// Ignore csrf fetch errors, rely on server validation
		}
	}
	// Timeout guard honoring caller AbortSignal.
	const controller = new AbortController();
	let timedOut = false;
	const timeoutId = setTimeout(() => {
		timedOut = true;
		controller.abort();
	}, REQUEST_TIMEOUT_MS);
	const forwardAbort = () => controller.abort();
	opts?.signal?.addEventListener("abort", forwardAbort, { once: true });

	// Let browser set multipart boundary for FormData.
	const isFormData = typeof FormData !== "undefined" && opts?.body instanceof FormData;
	let res: Response;
	try {
		res = await fetch(fetchUrl, {
			...opts,
			signal: controller.signal,
			credentials: "include",
			headers: {
				...(isFormData ? {} : { "Content-Type": "application/json" }),
				...authHeaders,
				...opts?.headers,
			},
		});
	} catch (err) {
		if (isAbortError(err)) {
			if (timedOut) {
				throw new ApiError(connectionErrorMessage(true), NETWORK_ERROR_STATUS);
			}
			// Caller-driven cancellation (e.g
			throw err;
		}
		throw new ApiError(connectionErrorMessage(timedOut), NETWORK_ERROR_STATUS);
	} finally {
		clearTimeout(timeoutId);
		opts?.signal?.removeEventListener("abort", forwardAbort);
	}
	if (!res.ok) {
		const text = await res.text();
		const failure = tryParseErrorBody(text);
		const failureCode = extractFailureCode(failure);
		const serverMessage = failure?.message?.trim() ? failure.message : undefined;
		if (
			res.status === HTTP_UNAUTHORIZED &&
			(failureCode === "kicked_out" || text.includes('"kicked_out"'))
		) {
			if (typeof window !== "undefined") {
				const now = Date.now();
				const last = lastKickByWindow.get(window) ?? 0;
				if (now - last > KICK_DEDUPE_MS) {
					lastKickByWindow.set(window, now);
					disconnectSessionSSE();
					clearSessionUser();
					notify.error("Դուք դուրս եք գցվել այլ սարքից։");
					window.dispatchEvent(new CustomEvent("auth-kick", { detail: { reason: "kicked_out" } }));
				}
			}
			throw new ApiError("kicked_out", HTTP_UNAUTHORIZED);
		}
		if (
			(res.status === HTTP_UNAUTHORIZED || failureCode === "account_suspended") &&
			failureCode &&
			SESSION_CLEAR_CODES.has(failureCode)
		) {
			clearSessionUser();
		}
		// CSRF token expired/tampered → server sent a fresh one; retry once
		if (!isRetry && isMutating && isClient) {
			if (failure?.code?.startsWith?.("CSRF") && failure.csrfToken) {
				invalidateCsrfCache(failure.csrfToken);
				return send<T>(url, opts, schema, true);
			}
		}
		// Never expose raw response body; use parsed server message only.
		const statusFallback = `${res.status} ${res.statusText}`.trim();
		throw new ApiError(serverMessage || statusFallback, res.status);
	}
	// 204 means "no body": return the honest empty value instead of faking a `T`.
	if (res.status === HTTP_NO_CONTENT) return undefined as T;
	return parseJson<T>(res, schema);
}
