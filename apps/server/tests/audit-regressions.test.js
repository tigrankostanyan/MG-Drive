"use strict";

jest.mock("../src/repositories/test", () => ({
  findAllMetadata: jest.fn(),
  findAllMetadataAll: jest.fn(),
  findById: jest.fn(),
  createResult: jest.fn(),
  countAll: jest.fn(),
}));

jest.mock("../src/repositories/profile", () => ({
  getResultStats: jest.fn(),
  getLatestTestResultIds: jest.fn(),
  findResultsByIds: jest.fn(),
  findGroupProgress: jest.fn(),
  findAllGroupsWithQuestionCount: jest.fn(),
  findLatestReview: jest.fn(),
}));

const testRepo = require("../src/repositories/test");
const profileRepo = require("../src/repositories/profile");
const testService = require("../src/services/test");
const testController = require("../src/controllers/test");
const profileService = require("../src/services/profile");
const redis = require("../src/utils/redisClient");

describe("E2E audit regression fixes", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await redis.flushAll();
  });

  describe("1. Test card timeLimit matches actual 30-minute timer", () => {
    test("listMetadata, listAllMetadata, and getByIdCached all return timeLimit=30", async () => {
      testRepo.findAllMetadata.mockResolvedValue([
        {
          get: () => ({
            id: 1,
            title: "Թեստ",
            number: 1,
            slug: "test-1",
            questionCount: "20",
          }),
        },
      ]);
      testRepo.findAllMetadataAll.mockResolvedValue([
        {
          get: () => ({
            id: 1,
            title: "Թեստ",
            number: 1,
            questionCount: "20",
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
          }),
        },
      ]);
      testRepo.findById.mockResolvedValue({
        id: 1,
        title: "Թեստ",
        number: 1,
        slug: "test-1",
        questions: [
          {
            id: 101,
            number: 1,
            question: "Հարց 1",
            options: ["Ա", "Բ"],
            correctAnswerIndex: 1,
            explanation: "Բացատրություն",
          },
        ],
      });

      const list = await testService.listMetadata(1, 20);
      const all = await testService.listAllMetadata();
      const detail = await testService.getByIdCached(1, false);

      expect(list[0].timeLimit).toBe(30);
      expect(all[0].timeLimit).toBe(30);
      expect(detail.payload.timeLimit).toBe(30);
      expect(detail.payload.questions[0].correctAnswerIndex).toBeUndefined();
    });
  });

  describe("2. Actual test duration saving and profile display", () => {
    test("resolveAttemptDuration preserves active client timer duration and guards tampered values", () => {
      // User waited 5s before clicking first answer, then took 12s -> client=12, server=17 => 12
      expect(testService.resolveAttemptDuration(17, 12)).toBe(12);
      // Small clock skew (+2s) still trusts client timer
      expect(testService.resolveAttemptDuration(10, 12)).toBe(12);
      // Tampered client duration far above server duration is clamped to server duration
      expect(testService.resolveAttemptDuration(20, 600)).toBe(20);
      // Retry / admin without active server attempt uses sanitized client duration
      expect(testService.resolveAttemptDuration(0, 45)).toBe(45);
      // Values above 30-minute limit are capped at 1800s
      expect(testService.resolveAttemptDuration(0, 9999)).toBe(1800);
      // Missing client duration falls back to server duration
      expect(testService.resolveAttemptDuration(33, 0)).toBe(33);
    });

    test("checkAnswers -> submitResult persists actual duration and wrongQuestionIds", async () => {
      testRepo.findById.mockResolvedValue({
        id: 7,
        title: "Թեստ 7",
        number: 7,
        slug: "test-7",
        questions: [
          { id: 11, number: 1, correctAnswerIndex: 1, explanation: "e1" },
          { id: 12, number: 2, correctAnswerIndex: 2, explanation: "e2" },
        ],
      });
      testRepo.createResult.mockImplementation(async (payload) => ({
        id: 500,
        ...payload,
        createdAt: "2026-12-29T00:00:00.000Z",
      }));

      const runController = (handler, req) =>
        new Promise((resolve, reject) => {
          const res = {
            statusCode: null,
            body: null,
            status: jest.fn(function (code) {
              this.statusCode = code;
              return this;
            }),
            json: jest.fn(function (payload) {
              this.body = payload;
              resolve(this);
              return this;
            }),
          };
          handler(req, res, (err) => (err ? reject(err) : resolve(res)));
        });

      // Check answers with client elapsed duration = 42s (e.g. after retry or direct run)
      const checkRes = await runController(testController.checkAnswers, {
        params: { id: 7 },
        user: { id: 99, role: "student" },
        body: { answers: { 11: 0, 12: 0 }, time_spent: 42 },
      });

      expect(checkRes.status).toHaveBeenCalledWith(200);

      // Submit result
      const submitRes = await runController(testController.submitResult, {
        user: { id: 99, role: "student" },
        body: { testId: 7, answers: { 11: 0, 12: 0 }, time_spent: 42 },
      });

      expect(submitRes.status).toHaveBeenCalledWith(201);

      expect(testRepo.createResult).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 99,
          testId: 7,
          correct_count: 1,
          wrong_count: 1,
          score: 50,
          time_spent: 42,
          status: "failed",
        }),
      );
      expect(await testService.getWrongQuestionIds(99, 7)).toEqual([12]);
    });
  });

  describe("3. Completed groups counter excludes partial/incomplete groups", () => {
    const makeGroup = (id, title, number, questionCount) => ({
      id,
      title,
      number,
      text: `Տեքստ ${number}`,
      get: (field) => (field === "questionCount" ? String(questionCount) : undefined),
    });

    test("getProfile excludes partial groups and 0-question groups from completedGroups", async () => {
      profileRepo.getResultStats.mockResolvedValue({
        totalTests: 1,
        passedTests: 1,
        avgScore: 95,
      });
      profileRepo.getLatestTestResultIds.mockResolvedValue([
        { testId: 7, latestId: 500, attempts: 2 },
      ]);
      profileRepo.findResultsByIds.mockResolvedValue([
        {
          id: 500,
          testId: 7,
          groupId: null,
          test: { title: "Թեստ 7" },
          group: null,
          score: 95,
          correct_count: 19,
          wrong_count: 1,
          time_spent: 135,
          status: "passed",
          createdAt: "2026-12-29T00:00:00.000Z",
        },
      ]);
      await testService.saveWrongQuestionIds(42, 7, [12]);

      profileRepo.findAllGroupsWithQuestionCount.mockResolvedValue([
        makeGroup(1, "Խումբ", 1, 20), // fully completed (20/20)
        makeGroup(2, "Խումբ", 2, 20), // partial (5/20)
        makeGroup(3, "Խումբ", 3, 200), // almost complete (199/200) -> still incomplete!
        makeGroup(4, "Խումբ", 4, 0), // 0 questions -> not completed
      ]);

      const answers20 = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0]));
      const answers5 = Object.fromEntries(Array.from({ length: 5 }, (_, i) => [i + 1, 0]));
      const answers199 = Object.fromEntries(Array.from({ length: 199 }, (_, i) => [i + 1, 0]));
      const answers1 = { 1: 0 };

      profileRepo.findGroupProgress.mockResolvedValue([
        { groupId: 1, group: { id: 1, title: "Խումբ", number: 1, text: "Գ1" }, answers: answers20 },
        { groupId: 2, group: { id: 2, title: "Խումբ", number: 2, text: "Գ2" }, answers: answers5 },
        { groupId: 3, group: { id: 3, title: "Խումբ", number: 3, text: "Գ3" }, answers: answers199 },
        { groupId: 4, group: { id: 4, title: "Խումբ", number: 4, text: "Գ4" }, answers: answers1 },
      ]);
      profileRepo.findLatestReview.mockResolvedValue(null);

      const profile = await profileService.getProfile({ id: 42, name: "Student" });

      expect(profile.stats.totalGroups).toBe(4);
      expect(profile.stats.completedGroups).toBe(1);
      expect(profile.stats.progressPercent).toBe(25);
      expect(profile.completedTopics).toEqual([
        expect.objectContaining({ groupId: 1, answeredCount: 20, totalQuestions: 20, isCompleted: true }),
        expect.objectContaining({ groupId: 2, answeredCount: 5, totalQuestions: 20, isCompleted: false }),
        expect.objectContaining({ groupId: 3, answeredCount: 199, totalQuestions: 200, isCompleted: false }),
        expect.objectContaining({ groupId: 4, answeredCount: 1, totalQuestions: 0, isCompleted: false }),
      ]);
      // Profile result exposes saved duration and wrongQuestionIds
      expect(profile.results[0].timeSpent).toBe(135);
      expect(profile.results[0].wrongQuestionIds).toEqual([12]);
    });

    test("getProgress excludes partial and 0-question groups from completedGroups", async () => {
      profileRepo.findAllGroupsWithQuestionCount.mockResolvedValue([
        makeGroup(1, "Խումբ", 1, 10),
        makeGroup(2, "Խումբ", 2, 10),
        makeGroup(3, "Խումբ", 3, 0),
      ]);
      profileRepo.findGroupProgress.mockResolvedValue([
        {
          groupId: 1,
          answers: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, 0])),
          updatedAt: "2026-12-29T00:00:00.000Z",
        },
        {
          groupId: 2,
          answers: { 1: 0, 2: 1 },
          updatedAt: "2026-12-29T00:00:00.000Z",
        },
        {
          groupId: 3,
          answers: { 1: 0 },
          updatedAt: "2026-12-29T00:00:00.000Z",
        },
      ]);

      const progress = await profileService.getProgress(42);

      expect(progress.totalGroups).toBe(3);
      expect(progress.completedGroups).toBe(1);
      expect(progress.progressPercent).toBe(33);
      expect(progress.groups.map((g) => ({ id: g.groupId, isCompleted: g.isCompleted }))).toEqual([
        { id: 1, isCompleted: true },
        { id: 2, isCompleted: false },
        { id: 3, isCompleted: false },
      ]);
    });
  });
});
