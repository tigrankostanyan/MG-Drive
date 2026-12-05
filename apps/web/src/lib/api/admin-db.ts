import { ApiError, BASE, request } from "./client";
import { parseErrorBody } from "./schemas";

const EXPORT_TIMEOUT_MS = 60_000;

export type DbTable = {
	name: string;
	rows: number;
	sizeKb: number;
};

function sanitizeDownloadFilename(raw: string): string {
	const base = raw.split(/[\\/]/).pop() ?? "";
	const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_");
	return cleaned || "database_dump.sql";
}

export async function listDatabaseTables(): Promise<DbTable[]> {
	const body = await request<{ data: { tables: DbTable[] } }>("/admin/db/tables");
	return body.data.tables;
}

export async function exportDatabase(table?: string): Promise<void> {
	const query = table ? `?table=${encodeURIComponent(table)}` : "";
	const res = await fetch(`${BASE}/admin/db/export${query}`, {
		method: "GET",
		credentials: "include",
		signal: AbortSignal.timeout(EXPORT_TIMEOUT_MS),
	});
	if (!res.ok) {
		const raw = await res.text().catch(() => "");
		let message = `${res.status} ${res.statusText}`.trim();
		try {
			const parsed = parseErrorBody(JSON.parse(raw));
			if (parsed?.message?.trim()) message = parsed.message;
		} catch {
			// Ignore non-JSON error bodies so HTML traces never surface to the UI.
		}
		throw new ApiError(message, res.status);
	}

	const disposition = res.headers.get("content-disposition") || "";
	const match = disposition.match(/filename="?([^"]+)"?/);
	const filename = sanitizeDownloadFilename(match?.[1] || "database_dump.sql");

	const blob = await res.blob();
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}

export async function importDatabase(
	file: File,
	table?: string,
): Promise<{ bytes: number; database: string; table: string | null }> {
	const form = new FormData();
	form.append("dump", file);
	if (table) form.append("table", table);

	const body = await request<{
		data: { bytes: number; database: string; table: string | null };
	}>("/admin/db/import", {
		method: "POST",
		body: form,
	});
	return body.data;
}
