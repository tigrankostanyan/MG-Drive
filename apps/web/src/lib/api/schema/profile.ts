import { z } from "zod";
import { sessionUserSchema } from "./core";

export const profileResultSchema = z
	.object({
		id: z.number(),
		testId: z.number(),
		groupId: z.number().nullable(),
		testTitle: z.string(),
		testNumber: z.number().nullable().optional(),
		groupTitle: z.string().nullable(),
		score: z.number(),
		correctCount: z.number(),
		wrongCount: z.number(),
		timeSpent: z.number().nullable(),
		status: z.string(),
		attempts: z.number().optional(),
		wrongQuestionIds: z.array(z.number()).optional(),
		createdAt: z.string(),
	})
	.passthrough();

export const profileFeedbackSchema = z
	.object({
		id: z.number(),
		rating: z.number().nullable(),
		name: z.string().nullable(),
		type: z.string().nullable(),
		comment: z.string().nullable(),
		date: z.string().nullable(),
	})
	.passthrough()
	.nullable();

export const profileCompletedTopicSchema = z
	.object({
		groupId: z.number(),
		title: z.string(),
		number: z.number().nullable().optional(),
		text: z.string().nullable().optional(),
		answeredCount: z.number(),
		totalQuestions: z.number(),
		isCompleted: z.boolean().optional(),
	})
	.passthrough();

export const profileStatsSchema = z
	.object({
		totalTests: z.number(),
		passedTests: z.number(),
		failedTests: z.number(),
		avgScore: z.number(),
		progressPercent: z.number(),
		totalGroups: z.number(),
		completedGroups: z.number(),
	})
	.passthrough();

export const profileDataSchema = z
	.object({
		user: sessionUserSchema,
		stats: profileStatsSchema,
		results: z.array(profileResultSchema),
		wrongAnswers: z.array(profileResultSchema),
		completedTopics: z.array(profileCompletedTopicSchema),
		feedback: profileFeedbackSchema,
	})
	.passthrough();

const profileProgressDataSchema = z
	.object({
		progressPercent: z.number(),
		completedGroups: z.number(),
		totalGroups: z.number(),
		groups: z.array(
			z
				.object({
					groupId: z.number(),
					title: z.string(),
					number: z.number().nullable(),
					text: z.string().nullable().optional(),
					answeredCount: z.number(),
					totalQuestions: z.number(),
					hasProgress: z.boolean(),
					isCompleted: z.boolean().optional(),
					updatedAt: z.string().nullable(),
				})
				.passthrough(),
		),
	})
	.passthrough();

export const profileProgressResponseSchema = z
	.object({
		status: z.string().optional(),
		data: profileProgressDataSchema,
	})
	.passthrough();

export const profileResponseSchema = z
	.object({
		status: z.string().optional(),
		data: profileDataSchema,
	})
	.passthrough();
