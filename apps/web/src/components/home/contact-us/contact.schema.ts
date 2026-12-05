import * as z from "zod";
import { emailField, nameField, phoneField } from "@/lib/validation";

const MESSAGE_MIN = 10;
const LASTNAME_MAX = 100;
const SUBJECT_MAX = 150;
const MESSAGE_MAX = 2000;

export const contactFormSchema = z.object({
	name: nameField(),
	lastname: z.string().trim().max(LASTNAME_MAX, `Առավելագույնը ${LASTNAME_MAX} նիշ`),
	email: emailField(),
	phone: phoneField(),
	subject: z.string().trim().max(SUBJECT_MAX, `Առավելագույնը ${SUBJECT_MAX} նիշ`),
	message: z
		.string()
		.trim()
		.min(MESSAGE_MIN, "Հաղորդագրությունը պետք է լինի առնվազն 10 նշան")
		.max(MESSAGE_MAX, `Առավելագույնը ${MESSAGE_MAX} նիշ`),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
