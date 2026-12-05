import * as z from "zod";

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;
const PHONE_MIN_LENGTH = 6;
const PHONE_MAX_LENGTH = 25;
const EMAIL_MAX_LENGTH = 254;
const PHONE_FORMAT_RE = /^[+\d][\d\s\-()]{5,24}$/;

/** True when `value` is an integer greater than or equal to `min` (default 1). */
export function isPositiveInteger(value: number, min = 1): boolean {
	return Number.isInteger(value) && value >= min;
}

/** Person name field with a shared minimum length and required message. */
export function nameField(requiredMessage = "Անունը պարտադիր է") {
	return z
		.string()
		.trim()
		.min(NAME_MIN_LENGTH, requiredMessage)
		.max(NAME_MAX_LENGTH, `Առավելագույնը ${NAME_MAX_LENGTH} նիշ`);
}

/** Phone field with a shared minimum length and required message. */
export function phoneField(requiredMessage = "Հեռախոսահամարը պարտադիր է") {
	return z
		.string()
		.trim()
		.min(PHONE_MIN_LENGTH, requiredMessage)
		.max(PHONE_MAX_LENGTH, `Առավելագույնը ${PHONE_MAX_LENGTH} նիշ`)
		.regex(PHONE_FORMAT_RE, "Հեռախոսահամարը սխալ ձևաչափով է");
}

/** Required e-mail field with a shared format message. */
export function emailField(requiredMessage = "Էլ․ փոստը պարտադիր է") {
	return z
		.string()
		.trim()
		.min(1, requiredMessage)
		.max(EMAIL_MAX_LENGTH, `Առավելագույնը ${EMAIL_MAX_LENGTH} նիշ`)
		.email("Սխալ էլ․ հասցե");
}
