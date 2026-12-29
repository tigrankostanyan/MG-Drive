"use strict";
const repo = require("../repositories/profile");
const testService = require("./test");

function formatResult(r, attempts = 1, wrongQuestionIds = []) {
  return {
    id: r.id,
    testId: r.testId,
    groupId: r.groupId,
    testTitle: r.test?.title || "Անհայտ թեստ",
    testNumber: r.test?.number ?? null,
    groupTitle: r.group?.title || null,
    score: r.score,
    correctCount: r.correct_count,
    wrongCount: r.wrong_count,
    timeSpent: r.time_spent,
    status: r.status,
    attempts,
    wrongQuestionIds,
    createdAt: r.createdAt,
  };
}

async function getLatestResultsPerTest(userId) {
  const grouped = await repo.getLatestTestResultIds(userId);
  if (grouped.length === 0) return [];
  const latestIds = grouped.map((g) => Number(g.latestId)).filter(Number.isFinite);
  const attemptsById = new Map(
    grouped.map((g) => [Number(g.latestId), Number(g.attempts) || 1]),
  );
  const rows = await repo.findResultsByIds(latestIds);
  const wrongLists = await Promise.all(
    rows.map((r) =>
      r.wrong_count > 0 && r.testId
        ? testService.getWrongQuestionIds(userId, r.testId)
        : Promise.resolve([]),
    ),
  );
  return rows.map((r, idx) =>
    formatResult(r, attemptsById.get(r.id) || 1, wrongLists[idx] || []),
  );
}

async function getProfile(user) {
  const userId = user.id;
  const [statsRow, latestResults, progressRows, allGroups, feedback] = await Promise.all([
    repo.getResultStats(userId),
    getLatestResultsPerTest(userId),
    repo.findGroupProgress(userId),
    repo.findAllGroupsWithQuestionCount(),
    repo.findLatestReview(userId),
  ]);

  const totalTests = Number(statsRow?.totalTests) || 0;
  const passedTests = Number(statsRow?.passedTests) || 0;
  const avgScore = totalTests > 0 ? Math.round(Number(statsRow?.avgScore) || 0) : 0;

  const questionCountByGroup = new Map(
    allGroups.map((g) => [g.id, parseInt(g.get("questionCount") || 0, 10)]),
  );
  const startedRows = progressRows.filter(
    (p) => Object.keys(typeof p.answers === "object" && p.answers ? p.answers : {}).length > 0,
  );
  const completedTopics = startedRows.map((p) => {
    const groupId = p.group?.id ?? p.groupId;
    const answeredCount = Object.keys(typeof p.answers === "object" && p.answers ? p.answers : {}).length;
    const totalQuestions = questionCountByGroup.get(groupId) || 0;
    return {
      groupId,
      title: p.group?.title || "Անհայտ խումբ",
      number: p.group?.number ?? null,
      text: p.group?.text || null,
      answeredCount,
      totalQuestions,
      isCompleted: totalQuestions > 0 && answeredCount >= totalQuestions,
    };
  });
  const totalGroups = allGroups.length;
  const completedGroups = completedTopics.filter((t) => t.isCompleted).length;
  const progressPercent = totalGroups > 0 ? Math.round((completedGroups / totalGroups) * 100) : 0;

  return {
    user,
    stats: {
      totalTests,
      passedTests,
      failedTests: totalTests - passedTests,
      avgScore,
      progressPercent,
      totalGroups,
      completedGroups,
    },
    results: latestResults,
    wrongAnswers: latestResults.filter((r) => r.wrongCount > 0),
    completedTopics,
    feedback: feedback
      ? {
          id: feedback.id,
          rating: feedback.rating,
          name: feedback.name,
          type: feedback.type,
          comment: feedback.comment,
          date: feedback.date,
        }
      : null,
  };
}

async function getWrongAnswers(userId) {
  const results = await repo.findWrongResults(userId);
  const testIds = [...new Set(results.map((r) => r.testId).filter(Boolean))];
  const counts = await repo.countQuestionsByTestIds(testIds);
  const countMap = new Map(counts.map((c) => [Number(c.row_id), Number(c.count) || 0]));

  return results
    .filter((r) => Boolean(r.testId))
    .map((r) => ({
      resultId: r.id,
      testId: r.testId,
      testTitle: r.test?.title,
      testNumber: r.test?.number ?? null,
      wrongCount: r.wrong_count,
      correctCount: r.correct_count,
      score: r.score,
      date: r.createdAt,
      questionCount: countMap.get(Number(r.testId)) || 0,
    }));
}

async function getProgress(userId) {
  const [progressRows, groups] = await Promise.all([
    repo.findGroupProgress(userId),
    repo.findAllGroupsWithQuestionCount(),
  ]);
  const progressByGroup = new Map(progressRows.map((p) => [p.groupId, p]));

  const progressData = groups.map((g) => {
    const prog = progressByGroup.get(g.id);
    const answers = prog && typeof prog.answers === "object" && prog.answers ? prog.answers : {};
    const answeredCount = Object.keys(answers).length;
    const totalQuestions = parseInt(g.get("questionCount") || 0, 10);
    const isCompleted = totalQuestions > 0 && answeredCount >= totalQuestions;
    return {
      groupId: g.id,
      title: g.title,
      number: g.number,
      text: g.text || null,
      answeredCount,
      totalQuestions,
      hasProgress: answeredCount > 0,
      isCompleted,
      updatedAt: prog?.updatedAt || null,
    };
  });

  const completedGroups = progressData.filter((g) => g.isCompleted).length;
  const totalGroups = groups.length;
  return {
    progressPercent: totalGroups > 0 ? Math.round((completedGroups / totalGroups) * 100) : 0,
    completedGroups,
    totalGroups,
    groups: progressData,
  };
}

module.exports = {
  getProfile,
  getLatestResultsPerTest,
  getWrongAnswers,
  getProgress,
};
