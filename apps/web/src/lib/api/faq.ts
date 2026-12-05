import { request } from "./client";
import { faqsResponseSchema } from "./resource-schemas";
import type { FaqItemData } from "./types";
export async function fetchFaqs(): Promise<{ data: FaqItemData[] }> {
	const res = await request<{ faqs: FaqItemData[] }>("/faq", undefined, faqsResponseSchema);
	return { data: res.faqs ?? [] };
}
export async function createFaq(body: {
	question: string;
	answer: string;
}): Promise<{ data: FaqItemData }> {
	const res = await request<{ status: string; faq: FaqItemData }>("/faq", {
		method: "POST",
		body: JSON.stringify(body),
	});
	return { data: res.faq };
}
export async function updateFaq(
	id: number,
	body: { question?: string; answer?: string },
): Promise<{ data: FaqItemData }> {
	const res = await request<{ status: string; faq: FaqItemData }>(`/faq/${id}`, {
		method: "PATCH",
		body: JSON.stringify(body),
	});
	return { data: res.faq };
}
export async function deleteFaq(id: number) {
	return request<unknown>(`/faq/${id}`, { method: "DELETE" });
}
