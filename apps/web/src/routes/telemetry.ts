import { createFileRoute } from "@tanstack/react-router";
import { redactFields, truncate } from "@/lib/observability/redaction";
import { type LogLevel, type LogRecord, sendRecord } from "@/lib/observability/transport";
import { siteOrigin } from "@/lib/seo";

const HTTP_NO_CONTENT = 204;
const HTTP_BAD_REQUEST = 400;
const HTTP_FORBIDDEN = 403;
const HTTP_PAYLOAD_TOO_LARGE = 413;
const HTTP_TOO_MANY_REQUESTS = 429;
const MAX_BODY_LENGTH = 16_384;
const MAX_SCOPE_LENGTH = 120;
const MAX_MESSAGE_LENGTH = 1_024;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 60;
const RATE_MAP_CAP = 1_000;
const DEFAULT_LEVEL: LogLevel = "info";
const REPORT_SCOPE = "telemetry.report";
const ALLOWED_LEVELS = new Set<string>(["debug", "info", "warn", "error"]);
const ALLOWED_SCOPE_RE = /^(client|ui|perf|error|telemetry)\.[a-z0-9_.-]+$/i;

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
	const now = Date.now();
	const existing = rateBuckets.get(ip);
	if (existing && now < existing.resetAt) {
		existing.count += 1;
		return existing.count > RATE_MAX_REQUESTS;
	}
	if (rateBuckets.size >= RATE_MAP_CAP) {
		for (const [key, bucket] of rateBuckets) {
			if (now >= bucket.resetAt) rateBuckets.delete(key);
		}
		if (rateBuckets.size >= RATE_MAP_CAP) {
			const firstKey = rateBuckets.keys().next().value;
			if (firstKey !== undefined) rateBuckets.delete(firstKey);
		}
	}
	rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
	return false;
}

function getClientIp(request: Request): string {
	const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",").pop()?.trim();
	if (vercelIp) return vercelIp;
	const cfIp = request.headers.get("cf-connecting-ip")?.trim();
	if (cfIp) return cfIp;
	const forwarded = request.headers
		.get("x-forwarded-for")
		?.split(",")
		.map((part) => part.trim())
		.filter(Boolean);
	if (forwarded && forwarded.length > 0) {
		return forwarded[forwarded.length - 1] ?? "unknown";
	}
	return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isAllowedOrigin(request: Request): boolean {
	if (request.headers.get("sec-fetch-site") === "cross-site") return false;
	const origin = request.headers.get("origin");
	if (!origin) return false;
	const requestOrigin = new URL(request.url).origin;
	const configuredOrigin = siteOrigin();
	return origin === requestOrigin || (Boolean(configuredOrigin) && origin === configuredOrigin);
}

async function readBoundedText(request: Request): Promise<string | null> {
	const declaredLength = Number(request.headers.get("content-length"));
	if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_LENGTH) return null;
	if (!request.body) return "";
	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let totalBytes = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			totalBytes += value.byteLength;
			if (totalBytes > MAX_BODY_LENGTH) {
				await reader.cancel();
				return null;
			}
			chunks.push(value);
		}
	} catch {
		return null;
	}
	const combined = new Uint8Array(totalBytes);
	let offset = 0;
	for (const chunk of chunks) {
		combined.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return new TextDecoder().decode(combined);
}

function asString(value: unknown, max: number): string {
	return typeof value === "string" ? truncate(value).slice(0, max) : "";
}

function resolveScope(raw: unknown): string {
	const candidate = asString(raw, MAX_SCOPE_LENGTH);
	return ALLOWED_SCOPE_RE.test(candidate) ? candidate : REPORT_SCOPE;
}

function badRequest(status: number): Response {
	return new Response(null, { status });
}

export const Route = createFileRoute("/telemetry")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				if (!isAllowedOrigin(request)) {
					return badRequest(HTTP_FORBIDDEN);
				}
				if (isRateLimited(getClientIp(request))) {
					return badRequest(HTTP_TOO_MANY_REQUESTS);
				}
				const raw = await readBoundedText(request);
				if (raw === null) {
					return badRequest(HTTP_PAYLOAD_TOO_LARGE);
				}
				let payload: Record<string, unknown>;
				try {
					const parsed: unknown = JSON.parse(raw);
					if (parsed === null || typeof parsed !== "object") {
						return badRequest(HTTP_BAD_REQUEST);
					}
					payload = parsed as Record<string, unknown>;
				} catch {
					return badRequest(HTTP_BAD_REQUEST);
				}
				const level = ALLOWED_LEVELS.has(payload["level"] as string)
					? (payload["level"] as LogLevel)
					: DEFAULT_LEVEL;
				const record: LogRecord = {
					timestamp: new Date().toISOString(),
					level,
					scope: resolveScope(payload["scope"]),
					source: "client",
					message: asString(payload["message"], MAX_MESSAGE_LENGTH),
				};
				Object.assign(record, redactFields(payload));
				sendRecord(record);
				return new Response(null, { status: HTTP_NO_CONTENT });
			},
		},
	},
});
