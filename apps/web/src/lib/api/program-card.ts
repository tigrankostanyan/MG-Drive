import { request } from "./client";
import type { ProgramCardItem } from "./types";

export type ProgramCardPayload = {
	icon?: string;
	label: string;
	value?: string;
	unit?: string;
	schedule?: string;
	note?: string;
	sortControl?: number;
};

export async function fetchProgramCards(): Promise<{ data: ProgramCardItem[] }> {
	const res = await request<{ cards: ProgramCardItem[] }>("/program-cards");
	return { data: res.cards ?? [] };
}

export async function createProgramCard(
	body: ProgramCardPayload,
): Promise<{ data: ProgramCardItem }> {
	const res = await request<{ status: string; card: ProgramCardItem }>("/program-cards", {
		method: "POST",
		body: JSON.stringify(body),
	});
	return { data: res.card };
}

export async function updateProgramCard(
	id: number,
	body: Partial<ProgramCardPayload>,
): Promise<{ data: ProgramCardItem }> {
	const res = await request<{ status: string; card: ProgramCardItem }>(`/program-cards/${id}`, {
		method: "PATCH",
		body: JSON.stringify(body),
	});
	return { data: res.card };
}

export async function deleteProgramCard(id: number) {
	return request<unknown>(`/program-cards/${id}`, { method: "DELETE" });
}
