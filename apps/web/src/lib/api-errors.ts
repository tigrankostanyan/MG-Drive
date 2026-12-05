import { ApiError } from "@/lib/api/client";

export function serverErrorText(err: unknown, fallback: string): string {
	return err instanceof ApiError && err.message ? err.message : fallback;
}
