import { z } from "zod";
import { ensureZodJitless } from "@/lib/zod-config";
import { ApiError, type ErrorBody } from "../client-base";

ensureZodJitless();

const HTTP_BAD_GATEWAY = 502;

export const errorBodySchema = z
	.object({
		status: z.string().optional(),
		message: z.string().optional(),
		code: z.string().optional(),
		error: z.string().optional(),
		csrfToken: z.string().optional(),
		retryAfter: z.union([z.number(), z.string()]).optional(),
		reason: z.string().optional(),
	})
	.passthrough();

export const csrfResponseSchema = z
	.object({
		status: z.string().optional(),
		csrfToken: z.string().optional(),
	})
	.passthrough();

export const idEnvelopeSchema = z.object({ id: z.number() }).passthrough();

export const sessionUserSchema = z
	.object({
		id: z.number(),
		name: z.string(),
		email: z.string(),
		phone: z.string().nullish(),
		role: z.string().nullish(),
		address: z.string().nullish(),
		include_in_analytics: z.boolean().nullish(),
		has_paid: z.boolean().nullish(),
		isPaid: z.boolean().nullish(),
		paymentExpiresAt: z.string().nullish(),
		avatar: z.string().nullish(),
		sortControl: z.number().nullish(),
		createdAt: z.string().nullish(),
		files: z
			.array(
				z
					.object({
						id: z.number().nullish(),
						name: z.string(),
						ext: z.string(),
						name_used: z.string().nullish(),
					})
					.passthrough(),
			)
			.nullish(),
		studentGroup: z
			.object({
				grantStudentAccess: z.boolean().nullish(),
				activeFrom: z.string().nullish(),
				activeUntil: z.string().nullish(),
			})
			.passthrough()
			.nullish(),
	})
	.passthrough();

export const sessionResponseSchema = z
	.object({ status: z.string().optional(), user: sessionUserSchema.nullish() })
	.passthrough();

export const updateMeResponseSchema = z.object({ user: sessionUserSchema }).passthrough();

export const googleAuthResponseSchema = z.union([
	z.object({ user: sessionUserSchema }).passthrough(),
	z.object({ status: z.literal("mfa_required"), mfaToken: z.string().min(1) }).passthrough(),
]);

export async function parseJson<T>(res: Response, schema?: z.ZodType): Promise<T> {
	const raw: unknown = await res.json();
	if (schema) {
		const result = schema.safeParse(raw);
		if (!result.success) {
			throw new ApiError("Unexpected API response payload", HTTP_BAD_GATEWAY);
		}
		return result.data as T;
	}
	return raw as T;
}

export function parseErrorBody(raw: unknown): ErrorBody | null {
	const parsed = errorBodySchema.safeParse(raw);
	return parsed.success ? parsed.data : null;
}
