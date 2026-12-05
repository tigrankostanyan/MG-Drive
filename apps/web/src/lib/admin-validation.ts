import { z } from "zod";
import { safeHref, safeImageSrc } from "./safe-url";

const optionalHref = (label: string) =>
	z
		.string()
		.trim()
		.max(500, "Առավելագույնը 500 նիշ")
		.refine((v) => v === "" || Boolean(safeHref(v)), {
			message: `${label}-ը պետք է լինի վավեր http/https հղում`,
		});

const optionalImageUrl = (label = "Նկարի հղումը") =>
	z
		.string()
		.trim()
		.max(1000, "Առավելագույնը 1000 նիշ")
		.refine((v) => v === "" || Boolean(safeImageSrc(v)), {
			message: `${label} պետք է լինի վավեր https կամ ներքին / հղում`,
		});

const nonNegativePrice = z
	.number()
	.int("Գինը պետք է լինի ամբողջ թիվ")
	.min(0, "Գինը չի կարող լինել բացասական")
	.nullable();

export const adminContactSettingsSchema = z.object({
	phone: z
		.string()
		.trim()
		.min(1, "Մուտքագրեք հեռախոսահամարը")
		.max(30, "Հեռախոսահամարը շատ երկար է")
		.regex(/^[+\d][\d\s\-()]{5,29}$/, "Հեռախոսահամարը սխալ ձևաչափով է"),
	email: z
		.string()
		.trim()
		.min(1, "Մուտքագրեք էլ. փոստը")
		.max(254, "Էլ. փոստը շատ երկար է")
		.email("Մուտքագրեք վավեր էլ. փոստի հասցե"),
	address: z.string().trim().min(1, "Մուտքագրեք հասցեն").max(300, "Հասցեն շատ երկար է"),
	facebook: optionalHref("Facebook հղում"),
	instagram: optionalHref("Instagram հղում"),
	map_iframe: z.string().trim().max(2000, "Քարտեզի հղումը շատ երկար է"),
	priceTheory: nonNegativePrice,
	pricePractical: nonNegativePrice,
	pricePackage: nonNegativePrice,
	statTheoryValue: z.string().trim().max(60, "Առավելագույնը 60 նիշ"),
	statTheoryCaption: z.string().trim().max(160, "Առավելագույնը 160 նիշ"),
	statPracticalValue: z.string().trim().max(60, "Առավելագույնը 60 նիշ"),
	statPracticalCaption: z.string().trim().max(160, "Առավելագույնը 160 նիշ"),
	statTotalValue: z.string().trim().max(60, "Առավելագույնը 60 նիշ"),
	statTotalCaption: z.string().trim().max(160, "Առավելագույնը 160 նիշ"),
});

export const adminFaqSchema = z.object({
	question: z.string().trim().min(1, "Մուտքագրեք հարցը").max(500, "Առավելագույնը 500 նիշ"),
	answer: z.string().trim().min(1, "Մուտքագրեք պատասխանը").max(4000, "Առավելագույնը 4000 նիշ"),
});

export const adminTitleItemSchema = z.object({
	title: z.string().trim().min(1, "Մուտքագրեք անվանումը").max(200, "Առավելագույնը 200 նիշ"),
	text: z.string().trim().max(2000, "Առավելագույնը 2000 նիշ").optional(),
});

export const adminStudentGroupSchema = z
	.object({
		title: z.string().trim().min(1, "Մուտքագրեք խմբի անվանումը").max(120, "Առավելագույնը 120 նիշ"),
		activeFrom: z.string().nullable().optional(),
		activeUntil: z.string().nullable().optional(),
	})
	.refine(
		(v) => {
			if (!v.activeFrom || !v.activeUntil) return true;
			return new Date(v.activeFrom).getTime() < new Date(v.activeUntil).getTime();
		},
		{
			message: "Մեկնարկի ժամանակը պետք է լինի ավարտից շուտ",
			path: ["activeUntil"],
		},
	);

export const adminProgramCardSchema = z.object({
	icon: z.string().trim().min(1).max(60),
	label: z.string().trim().min(1, "Մուտքագրեք վերնագիրը").max(120, "Առավելագույնը 120 նիշ"),
	value: z.string().trim().max(60, "Առավելագույնը 60 նիշ"),
	unit: z.string().trim().max(60, "Առավելագույնը 60 նիշ"),
	schedule: z.string().trim().max(120, "Առավելագույնը 120 նիշ"),
	note: z.string().trim().max(400, "Առավելագույնը 400 նիշ"),
});

export const adminGallerySchema = z.object({
	title: z.string().trim().min(1, "Մուտքագրեք վերնագիրը").max(200, "Առավելագույնը 200 նիշ"),
	text: z.string().trim().max(1000, "Առավելագույնը 1000 նիշ"),
});

export const adminAboutSettingSchema = z.object({
	title: z.string().trim().min(1, "Մուտքագրեք վերնագիրը").max(250, "Առավելագույնը 250 նիշ"),
	description: z.string().trim().max(2500, "Առավելագույնը 2500 նիշ"),
	imageUrl: optionalImageUrl("Նկարի հղումը"),
});

export const adminHeroSettingSchema = z.object({
	title: z.string().trim().max(250, "Առավելագույնը 250 նիշ"),
	subtitle: z.string().trim().max(1000, "Առավելագույնը 1000 նիշ"),
	primary_button_text: z.string().trim().max(80, "Առավելագույնը 80 նիշ"),
	secondary_button_text: z.string().trim().max(80, "Առավելագույնը 80 նիշ"),
	background_image: optionalImageUrl("Ֆոնային նկարի հղումը"),
});

export const adminSiteSettingSchema = z.object({
	logoUrl: optionalImageUrl("Լոգոյի հղումը"),
});

const questionOptionSchema = z
	.string()
	.trim()
	.min(1)
	.max(500, "Պատասխանի տարբերակը չի կարող գերազանցել 500 նիշը");

export function validateQuestionPayload(input: {
	question: string;
	options: string[];
	correctAnswerIndex: number;
	number: number;
}):
	| {
			ok: true;
			data: { question: string; options: string[]; correctAnswerIndex: number; number: number };
	  }
	| { ok: false; error: string } {
	const trimmedQuestion = input.question.trim();
	if (trimmedQuestion.length < 3) {
		return { ok: false, error: "Հարցի տեքստը պետք է լինի առնվազն 3 նշան" };
	}
	if (trimmedQuestion.length > 2000) {
		return { ok: false, error: "Հարցի տեքստը չի կարող գերազանցել 2000 նիշը" };
	}

	const keptIndices: number[] = [];
	const compactedOptions: string[] = [];
	for (let i = 0; i < input.options.length; i += 1) {
		const raw = input.options[i]?.trim() ?? "";
		if (!raw) continue;
		const parsedOpt = questionOptionSchema.safeParse(raw);
		if (!parsedOpt.success) {
			return {
				ok: false,
				error: parsedOpt.error.issues[0]?.message ?? "Պատասխանի տարբերակը սխալ է",
			};
		}
		keptIndices.push(i);
		compactedOptions.push(parsedOpt.data);
	}

	if (compactedOptions.length < 2) {
		return { ok: false, error: "Անհրաժեշտ է առնվազն 2 լրացված պատասխան" };
	}

	const remappedIndex = keptIndices.indexOf(input.correctAnswerIndex);
	if (remappedIndex === -1) {
		return { ok: false, error: "Ընտրված ճիշտ պատասխանը դատարկ է կամ անվավեր" };
	}

	const number = Number.isInteger(input.number) && input.number > 0 ? input.number : 1;
	return {
		ok: true,
		data: {
			question: trimmedQuestion,
			options: compactedOptions,
			correctAnswerIndex: remappedIndex + 1,
			number,
		},
	};
}
