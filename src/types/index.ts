// API response shape matching your backend's ApiResponse class
export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

// User type
export interface User {
  id: string;
  email: string;
  role: string;
  createdAt: string;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

// â”€â”€ shared-config â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type Role = 'STUDENT' | 'PARENT' | 'TUTOR' | 'ADMIN';

export interface AuthUser {
  id: string;
  role: Role;
  email: string | null;
  phone: string | null;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RegisterResponse {
  userId: string;
  role: Role;
  studentProfileId?: string;
  parentProfileId?: string;
  tutorProfileId?: string;
  grade?: number; // student only
  accountStatus?: string; // student only
  onboardingStatus?: string; // parent only
  verificationStatus?: string; // tutor only
  verificationRequired: boolean;
}

export interface AppNotification {
  id: string;
  type: string; // CLASS_REMINDER | NEW_MESSAGE | COMPLAINT_RESOLVED | etc.
  payload: Record<string, unknown>;
  channel: 'PUSH' | 'EMAIL' | 'SMS';
  status: string;
  sentAt: string | null;
  readAt: string | null;
  createdAt: string;
}

export type PolicyType = 'PRIVACY' | 'TERMS' | 'SAFETY' | 'REFUND' | 'RULES';

export interface PolicyDocument {
  type: PolicyType;
  version: number;
  content: string; // markdown
  publishedAt: string;
}

export interface PolicyPublishResult {
  type: PolicyType;
  version: number;
  publishedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body?: string;
  audienceRoles: Role[];
  createdAt: string;
}

// â”€â”€ accounts-guardianship â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface StudentProfile {
  id: string;
  userId: string;
  grade: number;
  school: string | null;
  profilePictureUrl: string | null;
  subjectsOfInterest: string[]; // subject UUIDs
  academicLevel: string | null;
  learningGoals: string | null;
  preferredLanguage: string | null;
  learningSchedulePreference: { days: string[]; timeOfDay: string } | null;
  teachingStylePreference: string | null;
  budgetPreference: string | null; // Decimal-as-string
  formatPreference: 'ONE_TO_ONE' | 'ONE_TO_THREE' | 'ONE_TO_FIVE' | null;
  accountStatus: string;
}

export interface ParentStudentRelationship {
  id: string;
  studentId: string;
  studentName?: string | null;
  parentId: string;
  relationshipType?: 'MANDATORY_GUARDIAN' | 'OPTIONAL_GUARDIAN';
  status: 'INVITED' | 'ACTIVE' | 'REVOKED';
  createdAt: string;
}

export interface TutorProfile {
  id: string;
  userId: string;
  profilePictureUrl: string | null;
  bio: string | null;
  experienceDescription: string | null;
  educationInstitution: string | null;
  degree: string | null;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verifiedAt: string | null;
}

export interface TutorSubjectRanking {
  subjectId: string;
  subjectName: string;
  rank: 1 | 2;
}

export interface AvailabilitySlot {
  id: string;
  dayOfWeek: number; // 0-6
  startTime: string;
  endTime: string;
  isRecurring: boolean;
}

export interface Subject {
  id: string;
  name: string;
  isActive: boolean;
}

// â”€â”€ matching-cohorts â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type CohortFormat = 'ONE_TO_ONE' | 'ONE_TO_THREE' | 'ONE_TO_FIVE';

export interface TutorRecommendation {
  tutorId: string;
  name: string;
  profilePictureUrl: string | null;
  matchPercentage: number;
}

export interface MatchRequest {
  id: string;
  subjectId?: string;
  format: CohortFormat;
  path?: 'PATH_A' | 'PATH_B' | 'PATH_C';
  status: 'SEARCHING' | 'ZERO_MATCH_PENDING' | 'PENDING_ADMIN_ASSIGNMENT' | 'MATCHED' | 'CANCELLED';
  zeroMatchSince: string | null;
  resultingCohortId?: string | null;
}

export interface TutorSearchResult {
  tutorId: string;
  name: string;
  profilePictureUrl: string | null;
  verificationStatus: string;
  pricePerStudentPerHour: string | null;
}

export interface TutorProfileView {
  tutorId: string;
  name: string;
  profilePictureUrl: string | null;
  verificationStatus: string;
  educationInstitution: string | null;
  degree?: string;
  subjectsAndGrades: { subjectName: string; grades: string }[];
  uniqueStudentsTaught: number;
  availableSlots: { startTime: string; endTime: string }[];
}

export interface MatchingQueueItem {
  cohortId: string;
  path: 'PATH_A' | 'PATH_B' | 'PATH_C';
  format: CohortFormat;
  tutorId: string;
  tutorEmail?: string | null; // beyond Doc 06-api/03: shown in the admin queue
  studentIds: string[];
  students?: { id: string; name: string; email: string | null; grade: number | null }[];
  tutorName?: string | null;
  subjectName?: string | null;
  sessionsPerWeek?: number | null;
  createdAt: string;
  isOverdue: boolean;
  adminOverdueNotifiedAt: string | null;
  studentDelayNotifiedAt: string | null;
}

export interface MatchingQueueResponse {
  queue: MatchingQueueItem[]; // API doc key; 8-3 says `items` (unresolved)
  page: number;
  limit: number;
  total: number;
}

export interface Cohort {
  cohortId: string;
  cohortMembershipId: string;
  format: CohortFormat;
  status:
    | 'FORMING'
    | 'PENDING_APPROVAL'
    | 'PENDING_ADMIN_APPROVAL'
    | 'PENDING_PAYMENT'
    | 'ACTIVE'
    | 'ENDED';
  targetGroupSize: number;
  memberCount?: number; // beyond Doc 06-api/03: non-ended memberships in the cohort
  groupFormationWindowExpiresAt: string | null;
  membershipStatus: 'PENDING_PAYMENT' | 'ACTIVE' | 'ENDED';
}

export interface CohortMember {
  // Full detail only for the 1-to-1 tutor's own profile view;
  // group-format members are always name + photo only.
  id: string;
  role: 'TUTOR' | 'STUDENT';
  displayName: string;
  profilePictureUrl: string | null;
}

// ── class-delivery-library ─────────────────────────────────
export type SessionStatus =
  'SCHEDULED' | 'COMPLETED' | 'MISSED' | 'RESCHEDULED' | 'PAYMENT_PAUSE_RESCHEDULED' | 'CANCELLED';
export type RecordingStatus = 'PENDING' | 'AVAILABLE' | 'MISSING' | 'ESCALATED';

export interface ScheduledSession {
  id: string;
  cohortId: string;
  scheduledStart: string;
  scheduledEnd: string;
  jitsiLinkUrl: string | null;
  jitsiLinkSentAt: string | null;
  status: SessionStatus;
  isMakeup: boolean;
  makeupForSessionId: string | null;
  recordingStatus: RecordingStatus;
}

export interface RecordingConsentStatus {
  acknowledged: boolean;
  acknowledgedAt: string | null;
}

export interface Recording {
  id: string;
  sessionId: string;
  cohortId: string;
  keepPermanently: boolean;
  expiresAt: string | null; // null once keepPermanently is true
  sessionNumber?: number | null; // position of the session within its cohort (1 = first)
  sessionStart?: string | null;
  createdAt: string;
}

export interface LibraryMaterial {
  id: string;
  cohortId: string;
  title: string;
  fileUrl: string;
  uploadedAt: string;
}

export interface RescheduleRequest {
  id: string;
  sessionId: string;
  requestedNewTime: string;
  classification: 'FREE_RESCHEDULE' | 'SAME_DAY_MISS'; // 12-hour boundary rule
}

export interface WeeklyAssessment {
  id: string;
  studentId: string;
  cohortId: string;
  weekOf: string;
  scoreSummary: string;
  feedback: string;
  createdAt: string;
}

export type SessionMissCausedBy = 'TUTOR' | 'STUDENT';
export type SessionMissType = 'NO_SHOW' | 'LATE_CANCELLATION' | 'TECHNICAL_FAILURE';

export interface SessionMiss {
  id: string;
  sessionId: string;
  subjectName?: string | null;
  scheduledStart?: string | null;
  scheduledEnd?: string | null;
  causedBy: SessionMissCausedBy;
  missType: SessionMissType;
  tutorId: string;
  tutorName?: string | null;
  makeupSessionId: string | null; // null for STUDENT-caused misses
  createdAt: string;
}

export interface SessionMissListResponse {
  misses: SessionMiss[];
  escalationFlag: boolean | null; // per-tutor; null for unfiltered Admin (FR-MK-003)
  escalatedTutorIds: string[]; // unfiltered Admin only; [] otherwise
  page: number;
  limit: number;
  total: number;
}

export interface RecordSessionMissBody {
  sessionId: string;
  causedBy: SessionMissCausedBy;
  missType: SessionMissType;
}

export type RecordSessionMissResult =
  | {
      id: string;
      sessionId: string;
      causedBy: 'TUTOR';
      missType: SessionMissType;
      makeupSessionId: string;
      makeupDeadline: string;
      tutorEarningRateForMakeup: 'REDUCED_MAKEUP';
    }
  | {
      id: string;
      sessionId: string;
      causedBy: 'STUDENT';
      missType: SessionMissType;
      makeupSessionId: null;
      tutorEarningRateForOriginalSession: 'FULL';
    };

// â”€â”€ messaging â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface MessageThread {
  id: string;
  cohortId: string;
  format: 'ONE_TO_ONE' | 'ONE_TO_THREE' | 'ONE_TO_FIVE';
  status: 'ACTIVE' | 'ARCHIVED' | 'CLOSED_BY_ADMIN';
  participantCount: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderRole: 'STUDENT' | 'PARENT' | 'TUTOR';
  senderName?: string | null;
  body: string;
  createdAt: string;
}

export interface MessagesResponse {
  messages: Message[];
  page: number;
  limit: number;
  total: number;
}

// Admin review: the API returns no senderRole here.
export interface AdminThreadView {
  id: string;
  cohortId: string;
  status: MessageThread['status'];
  messages: {
    id: string;
    senderId: string;
    senderName?: string | null;
    senderRole?: 'STUDENT' | 'PARENT' | 'TUTOR';
    body: string;
    createdAt: string;
  }[];
  page: number;
  limit: number;
  total: number;
}

// â”€â”€ gamification-engagement â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface XPProgress {
  totalXP: number;
  streak: {
    currentStreakDays: number;
    longestStreakDays: number;
    lastActivityDate: string;
  };
  recentEntries: { amount: number; reason: string; createdAt: string }[];
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  xp: number;
}

export interface Leaderboard {
  grade: number;
  period: 'WEEKLY' | 'MONTHLY';
  rankings: LeaderboardEntry[];
  callerRank: number;
}

export interface Badge {
  badgeId: string;
  name: string;
  description: string;
  earnedAt: string;
}

export interface AdminBadge {
  id: string;
  name: string;
  category: 'STUDENT' | 'TUTOR';
  criteriaDescription: string;
  isActive: boolean;
}

export interface XPAdjustment {
  id: string;
  studentId: string;
  amount: number;
  reason: 'OTHER';
  note: string;
  createdAt: string;
}

export interface Challenge {
  id: string;
  description?: string;
  title: string;
  period: 'WEEKLY' | 'MONTHLY';
  startsAt: string;
  endsAt: string;
  targetValue: number;
}

export interface ChallengeProgress {
  challengeId: string;
  progressValue: number;
  completedAt: string | null;
}

export interface AdminBadgesResponse {
  badges: AdminBadge[];
  page: number;
  limit: number;
  total: number;
}

// â”€â”€ payments-earnings (money fields are Decimal-as-string) â”€â”€
export interface PaymentPreview {
  hourlyRate: string;
  sessionsBilled: number;
  originalAmount: string;
  discountAmount: string;
  amount: string;
  billingPeriodDays: number;
}

export interface InitiatedPayment {
  paymentId: string;
  chapaCheckoutUrl: string;
  amount: string;
  status: 'PENDING';
}

export interface PaymentRecord {
  id: string;
  amount: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  billingPeriodStart: string;
  billingPeriodEnd: string;
  createdAt: string;
}

export interface PaymentHistoryResponse {
  payments: PaymentRecord[];
  page: number;
  limit: number;
  total: number;
}

export interface NextPaymentDueItem {
  cohortMembershipId: string;
  format: string;
  nextPaymentDate: string;
  daysLeft: number;
  status: 'OK' | 'DUE_SOON' | 'DUE_TODAY' | 'OVERDUE' | 'PAUSED';
}

export interface PaymentPauseStatus {
  isPaused: boolean;
  startedAt?: string;
  reason?: string;
  affectedSessions?: { sessionId: string; originalStart: string; status: string }[];
}

export interface FormatPricing {
  format: 'ONE_TO_ONE' | 'ONE_TO_THREE' | 'ONE_TO_FIVE';
  pricePerStudentPerHour: string;
  totalPerHour: string;
  platformSharePerHour: string;
  tutorSharePerHour: string;
}

export type RefundStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface RefundCase {
  studentName?: string;
  studentEmail?: string | null;
  tutorName?: string;
  tutorEmail?: string | null;
  id: string;
  paymentId: string;
  amount: string;
  reason: string;
  status: RefundStatus;
  sessionsRemaining: number;
  totalSessionsBilled: number;
  approvedById: string | null;
  approvedAt: string | null;
  rejectedById: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface RefundQueueResponse {
  refunds: RefundCase[];
  page: number;
  limit: number;
  total: number;
}

export interface TutorEarning {
  sessionId: string;
  amount: string;
  rateType: 'FULL' | 'REDUCED_MAKEUP';
  createdAt: string;
  session?: { scheduledStart: string; cohort?: { format: string } | null };
}

export interface UpcomingPayout {
  periodStart: string;
  periodEnd: string;
  estimatedTotal: string;
  expectedDate: string;
}

export interface TutorEarningsResponse {
  earnings: TutorEarning[];
  upcomingPayout: UpcomingPayout;
  page: number;
  limit: number;
  total: number;
}

export interface PayoutBatch {
  id: string;
  tutorId: string;
  periodStart: string;
  periodEnd: string;
  totalAmount: string;
  status: 'PENDING' | 'PAID';
  tutorName?: string | null;
  sessionCount?: number;
}

export interface DuePayout {
  tutorId: string;
  tutorName: string | null;
  cycleStart: string;
  dueDate: string;
  daysLeft: number;
  status: 'OVERDUE' | 'TODAY' | 'UPCOMING';
  sessionCount: number;
  totalAmount: string;
}

export interface PayoutsResponse {
  payouts: PayoutBatch[];
  page: number;
  limit: number;
  total: number;
}

export interface ActivePromotion {
  code: string;
  discountType: 'PERCENT' | 'FIXED_ETB';
  discountValue: string;
  validTo: string;
}

export interface CreatedPromotion {
  id: string;
  code: string;
  isActive: boolean;
}

export interface AdminPromotion extends ActivePromotion, CreatedPromotion {
  validFrom: string;
}

// â”€â”€ support-trust-admin â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export type ComplaintCategory =
  'SESSION_ISSUE' | 'TUTOR_CONDUCT' | 'PAYMENT_ISSUE' | 'MESSAGE_ISSUE' | 'OTHER';
export type ComplaintStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';
export type ResolutionAction = 'NO_ACTION' | 'WARNING_ISSUED' | 'REFUND_ISSUED' | 'TUTOR_SUSPENDED';

export interface ComplaintSummary {
  id: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  createdAt: string;
  resolvedAt: string | null;
}

export interface ComplaintDetail extends ComplaintSummary {
  description: string;
  resolutionAction: ResolutionAction | null;
  reporterMessage?: string | null;
}

export interface AdminComplaintDetail extends ComplaintDetail {
  reporterId: string;
  reporterRole: 'STUDENT' | 'PARENT' | 'TUTOR';
  relatedCohortId: string | null;
  relatedSessionId: string | null;
  relatedPaymentId: string | null;
  relatedThreadId: string | null;
  resolutionNotes: string | null;
  resolvedById: string | null;
}

export interface SupportContact {
  phone: string;
  telegramHandle: string;
  hours: string;
}

export interface PlatformHealth {
  openDisputes: number;
  overdueMatchApprovals: number;
  recordingComplianceEscalations: number;
  pendingPayoutBatches: number;
  generatedAt: string;
}

export type ActivityEventType =
  'BOOKING' | 'PAYMENT' | 'DISPUTE' | 'TUTOR_VERIFICATION' | 'REFUND' | 'PAYOUT';

export interface ActivityEvent {
  personName?: string;
  currentStatus?: string;
  subject?: string;
  category?: string;
  amountEtb?: string;
  id: string;
  eventType: ActivityEventType;
  summary: string;
  relatedEntityType: string; // e.g. 'ComplaintReport'
  relatedEntityId: string;
  occurredAt: string; // ISO
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ActivityHistoryPage {
  countsByType?: Record<ActivityEventType, number>;
  events: ActivityEvent[];
  page: number;
  limit: number;
  total: number;
}
export interface TutorPerformanceRow {
  tutorId: string;
  fullName: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uniqueStudentsTaught: number;
  activeCohortCount: number;
  completedSessionCount: number;
  tutorCausedMissCount: number;
  badgeCount: number;
  complaintCount: number;
  createdAt: string;
}

export type TutorGroupBand = 'none' | 'one' | 'multiple';
export interface TutorPerformancePage {
  summary?: {
    byGroups: Record<TutorGroupBand, number>;
    activeGroups: number;
    completedSessions: number;
    tutorMisses: number;
    badges: number;
  };
  tutors: TutorPerformanceRow[];
  page: number;
  limit: number;
  total: number;
  pagination?: Pagination;
}

// â”€â”€ admin people (covers Dev A's useUsers; API 02 GET /admin/people) â”€â”€
export type UserAccountStatus = 'ACTIVE' | 'SUSPENDED' | 'RESTRICTED';

export interface AdminUser {
  id: string;
  role: Role;
  email: string | null;
  phone: string | null;
  status: UserAccountStatus;
  createdAt: string;
}
export interface AdminPeopleResponse {
  users: AdminUser[];
  page: number;
  limit: number;
  total: number;
}
// â”€â”€ admin tutor verification (API 02 GET /admin/tutors/pending) â”€â”€
export interface PendingTutor {
  id: string;
  userId: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  profilePictureUrl?: string | null;
  bio?: string | null;
  degree?: string | null;
  subjects?: { subjectId: string; name: string | null; rank: number }[];
  experienceDescription: string | null;
  educationInstitution: string | null;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
}

export interface PendingTutorsResponse {
  tutors: PendingTutor[];
  page: number;
  limit: number;
  total: number;
}

export interface AdminThreadSummary {
  id: string;
  cohortId: string;
  status: MessageThread['status'];
  createdAt: string;
  messageCount: number;
  format?: string;
  subjectName: string | null;
  tutorName: string | null;
  studentNames: string[];
}

export interface AdminThreadList {
  threads: AdminThreadSummary[];
  page: number;
  limit: number;
  total: number;
}
