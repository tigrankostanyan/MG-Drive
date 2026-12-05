import { request } from "./client";
import type { ContactItem, ContactMessageItem } from "./types";
export async function fetchContactInfo(): Promise<{
	data: ContactItem | null;
}> {
	const res = await request<{ status: string; contact?: ContactItem }>("/contact");
	return { data: res.contact ?? null };
}
export async function updateContactInfo(
	body: Partial<ContactItem>,
): Promise<{ data: ContactItem }> {
	const res = await request<{ status: string; contact: ContactItem }>("/contact", {
		method: "PATCH",
		body: JSON.stringify(body),
	});
	return { data: res.contact };
}
export type ContactMessagePayload = {
	name: string;
	lastname: string;
	phone: string;
	email: string;
	subject: string;
	message: string;
};
export async function sendContactMessage(body: ContactMessagePayload): Promise<void> {
	await request<{ status: string }>("/contact/message", {
		method: "POST",
		body: JSON.stringify(body),
	});
}
export async function fetchContactMessages(): Promise<{ data: ContactMessageItem[] }> {
	const res = await request<{ status: string; items?: ContactMessageItem[] }>("/contact/message");
	return { data: res.items ?? [] };
}
export async function deleteContactMessage(id: number | string): Promise<void> {
	await request<unknown>(`/contact/message/${id}`, {
		method: "DELETE",
	});
}
