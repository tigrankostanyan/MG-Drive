export { fetchMenuItems, reorderMenuItems } from "./admin-menu";
export type {
	ActivityData,
	AnalyticsResponse,
	CategoryData,
	StudentAnalyticsItem,
	StudentAnalyticsResponse,
	StudentAnalyticsResultItem,
	StudentAnalyticsSummary,
} from "./analytics";
export {
	bulkToggleStudentAnalytics,
	fetchDashboardAnalytics,
	fetchStudentAnalytics,
	toggleStudentAnalytics,
} from "./analytics";

export type { MfaRequired, MfaStatus, PasswordSignInResult } from "./auth";
export {
	completeMfaChallenge,
	disableMfa,
	enrollMfa,
	fetchMe,
	fetchMfaStatus,
	googleLogin,
	logout,
	signIn,
	updateMe,
	verifyMfaEnrollment,
} from "./auth";
export type { ErrorBody } from "./client";
export { ApiError, fetchCsrfToken, getQuestionImageUrl, getUserImageUrl, request } from "./client";
export type { ContactMessagePayload } from "./contact";
export {
	fetchContactInfo,
	sendContactMessage,
	updateContactInfo,
} from "./contact";
export type { ApiErrorData } from "./errors";
export { normalizeError } from "./errors";
export {
	createFaq,
	deleteFaq,
	fetchFaqs,
	updateFaq,
} from "./faq";
export {
	checkGroupAnswers,
	createGroup,
	deleteGroup,
	fetchAllGroups,
	fetchGroup,
	fetchGroupMetadata,
	fetchGroupProgress,
	fetchGroupQuestions,
	fetchGroups,
	reorderGroups,
	saveGroupProgress,
	updateGroup,
} from "./groups";
export type { HeroSettingItem } from "./hero-setting";
export { getHeroSetting, updateHeroSetting } from "./hero-setting";
export type {
	ProfileCompletedTopic,
	ProfileData,
	ProfileFeedback,
	ProfileProgress,
	ProfileProgressGroup,
	ProfileResult,
	ProfileStats,
} from "./profile";
export {
	fetchProfile,
	fetchProfileProgress,
	formatProfileDate,
} from "./profile";
export {
	createQuestion,
	deleteQuestion,
	fetchQuestions,
	reorderQuestions,
	updateQuestion,
} from "./questions";
export type { RegistrationPayload } from "./registrations";
export {
	createRegistration,
	deleteRegistration,
	fetchRegistrations,
} from "./registrations";
export type { ReviewItem } from "./reviews";
export { addReview, fetchReviews } from "./reviews";
export type { SiteSettingItem, SiteSettingPayload } from "./site-setting";
export { deleteSiteLogo, getSiteSetting, updateSiteSetting } from "./site-setting";
export {
	assignStudentGroupStudents,
	createStudentGroup,
	deleteStudentGroup,
	fetchAllStudentGroups,
	fetchStudentGroupStudents,
	fetchStudentGroups,
	reorderStudentGroups,
	updateStudentGroup,
} from "./student-groups";

export {
	createTest,
	deleteTest,
	fetchAllTests,
	fetchTest,
	fetchTests,
	submitTestResult,
	updateTest,
} from "./tests";
export type {
	AdminMenuItemData,
	AnswerCheckResult,
	AuthResponse,
	ContactItem,
	FaqItemData,
	FileData,
	GroupData,
	GroupItem,
	QuestionData,
	QuestionOption,
	QuestionOptions,
	RegistrationItem,
	StudentGroupData,
	StudentRecord,
	TestData,
	UserItem,
} from "./types";
export { deleteUser, fetchUsers, reorderUsers, updateUser } from "./users";
