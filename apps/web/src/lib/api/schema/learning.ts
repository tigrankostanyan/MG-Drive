import { z } from "zod";

const questionOptionSchema = z.union([
	z.string(),
	z
		.object({
			hy: z.string().optional(),
			text: z.string().optional(),
		})
		.passthrough(),
]);

export const questionOptionSchemaArray = z
	.union([z.string(), z.array(questionOptionSchema)])
	.nullable();

const fileDataSchema = z.object({
	id: z.number(),
	name: z.string(),
	ext: z.string(),
	name_used: z.string().optional(),
	sizes: z
		.object({
			large: z.string().optional(),
			small: z.string().optional(),
		})
		.passthrough()
		.optional(),
});

export const questionDataSchema = z
	.object({
		id: z.number(),
		row_id: z.number().optional(),
		table_name: z.string().optional(),
		question: z.string(),
		correctAnswerIndex: z.number().optional(),
		number: z.number(),
		options: questionOptionSchemaArray,
		explanation: z.string().optional(),
		date: z.string().optional(),
		createdAt: z.string().optional(),
		updatedAt: z.string().optional(),
		files: z.array(fileDataSchema).optional(),
		owner: z
			.object({
				type: z.string(),
				data: z.object({
					number: z.number().optional(),
				}),
			})
			.passthrough()
			.optional(),
	})
	.passthrough();

export const questionViewSchema = z
	.object({
		id: z.number().int(),
		number: z.number().int().min(1),
		question: z.string().min(1, "Question text is required"),
		options: z.array(z.string()).length(4, "Exactly 4 options required"),
		image: z.string().url().optional(),
	})
	.strict();

export const testDataSchema = z
	.object({
		id: z.number().int(),
		title: z.string().min(1),
		number: z.number().int().min(1),
		slug: z.string(),
		type: z.string().optional(),
		questionCount: z.number().int().min(0).optional(),
		timeLimit: z.number().optional(),
	})
	.passthrough();

export const testResponseSchema = z
	.object({
		status: z.string().optional(),
		test: z
			.object({
				id: z.number().int(),
				title: z.string(),
				number: z.number().int(),
				slug: z.string(),
				type: z.string().optional(),
				timeLimit: z.number().optional(),
				questions: z.array(questionDataSchema).optional(),
			})
			.passthrough(),
	})
	.passthrough();

export const groupDataSchema = z
	.object({
		id: z.number().int(),
		title: z.string(),
		number: z.number().int(),
		sortControl: z.number(),
		text: z.string().nullable(),
		slug: z.string(),
		date: z.string().optional(),
		questions: z.array(z.object({ id: z.number() }).passthrough()).optional(),
		questionCount: z.number().int().optional(),
	})
	.passthrough();

export const groupResponseSchema = z
	.object({
		status: z.string().optional(),
		group: groupDataSchema,
	})
	.passthrough();

export const groupQuestionsResponseSchema = z
	.object({
		status: z.string().optional(),
		data: z.object({
			total: z.number().int(),
			questions: z.array(questionDataSchema),
		}),
	})
	.passthrough();

export const groupProgressResponseSchema = z
	.object({
		status: z.string().optional(),
		answers: z.record(z.string(), z.number()),
	})
	.passthrough();

export const answerCheckResponseSchema = z
	.object({
		status: z.string().optional(),
		results: z.array(
			z
				.object({
					id: z.number(),
					found: z.boolean(),
					correct: z.boolean().optional(),
					correctAnswerIndex: z.number().optional(),
					explanation: z.string().optional(),
				})
				.passthrough(),
		),
	})
	.passthrough();

export const testSubmissionSchema = z
	.object({
		testId: z.number().int().positive(),
		score: z.number().min(0).max(100),
		correct_count: z.number().int().min(0),
		wrong_count: z.number().int().min(0),
		time_spent: z.number().int().min(0).max(3600),
		status: z.enum(["passed", "failed"]),
	})
	.strict();
