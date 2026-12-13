export type Role = "ADMIN" | "STUDENT";

export type SubjectCode = "PHY" | "CHEM" | "MATH";
export type SubjectName = "Physics" | "Chemistry" | "Mathematics";

export type ChapterStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export type TaskCategory =
  | "LIVE_CLASS"
  | "BACKLOG_CLASS"
  | "DPP_PRACTICE"
  | "REVISION"
  | "TEST"
  | "GENERAL";

export type TaskStatus = "PENDING" | "PARTIAL" | "COMPLETED";

export type BacklogStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export type AnalyticsRange = "7d" | "30d";

export interface AuthUser {
  role: Role;
  name: string;
}

export interface LoginRequest {
  role: Role;
  pin: string;
}

export interface Chapter {
  id: string;
  subjectId: string;
  subjectName: SubjectName;
  subjectCode: SubjectCode;
  title: string;
  sortOrder: number;
  status: ChapterStatus;
  totalLectures: number | null;
  completedLectures: number;
  recordedLectureCount: number | null;
  startedAt: string | null;
  closedAt: string | null;
}

export interface SubjectWithChapters {
  id: string;
  name: SubjectName;
  code: SubjectCode;
  sortOrder: number;
  chapters: Chapter[];
}

export interface StudyTask {
  id: string;
  dailyPlanId: string;
  title: string;
  category: TaskCategory;
  chapterId: string | null;
  chapterTitle: string | null;
  subjectName: SubjectName | null;
  backlogItemId: string | null;
  lectureCount: number;
  plannedHours: number;
  actualHours: number;
  status: TaskStatus;
  slipReason: string | null;
  syncedToTrack: boolean;
}

export interface DailyPlan {
  id: string;
  date: string; // YYYY-MM-DD
  dailyNote: string | null;
  tasks: StudyTask[];
  streakDays?: number;
}

export interface CreateTaskPayload {
  title: string;
  category: TaskCategory;
  chapterId?: string | null;
  backlogItemId?: string | null;
  lectureCount?: number;
  plannedHours: number;
}

export interface UpdateTaskPayload {
  status: TaskStatus;
  actualHours?: number;
  slipReason?: string | null;
}

export interface BacklogItem {
  id: string;
  chapterId: string;
  chapterTitle: string;
  subjectName: SubjectName;
  subjectCode: SubjectCode;
  title: string;
  pendingLectures: number;
  initialHours: number;
  remainingHours: number;
  status: BacklogStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface BacklogSummary {
  totalPendingHours: number;
  weeklyDeltaHours: number;
  bySubject: Record<SubjectName, number>;
  items: BacklogItem[];
}

export interface CreateBacklogPayload {
  chapterId: string;
  title: string;
  pendingLectures: number;
  initialHours: number;
}

export interface UpdateBacklogPayload {
  remainingHours?: number;
  pendingLectures?: number;
  status?: BacklogStatus;
}

export interface TestRecord {
  id: string;
  name: string;
  testDate: string; // YYYY-MM-DD
  attended: boolean;
  marksObtained: number | null;
  totalMarks: number;
  notes: string | null;
}

export interface CreateTestPayload {
  name: string;
  testDate: string;
  attended: boolean;
  marksObtained: number | null;
  totalMarks: number;
  notes: string | null;
}

export interface TestSummary {
  attendedCount: number;
  totalCount: number;
  averagePercentage: number;
  bestPercentage: number;
  records: TestRecord[];
}

export interface HoursSeriesPoint {
  day: string;
  planned: number;
  actual: number;
}

export interface BacklogTrendPoint {
  day: string;
  hours: number;
}

export interface TaskBreakdownPoint {
  name: "Completed" | "Partial" | "Pending";
  value: number;
}

export interface SubjectProgressPoint {
  subject: string;
  value: number;
}

export interface TestScorePoint {
  name: string;
  score: number;
}

export interface SlipReasonStat {
  reason: string;
  percentage: number;
  tone: "rose" | "amber" | "indigo" | "slate";
}

export interface StudentAnalytics {
  range: AnalyticsRange;
  totalTasksInRange: number;
  hoursSeries: HoursSeriesPoint[];
  backlogTrend: BacklogTrendPoint[];
  taskBreakdown: TaskBreakdownPoint[];
  subjectProgress: SubjectProgressPoint[];
}

export interface AdminAnalytics {
  range: AnalyticsRange;
  pendingBacklogHours: number;
  backlogWeeklyDelta: number;
  weeklyActualHours: number;
  weeklyPlannedHours: number;
  taskCompletionRate: number;
  partialTaskCount: number;
  testAttendanceRate: number;
  testAverageScore: number;
  missedReflectionAlert: string | null;
  weeklyComparison: {
    hoursStudied: { current: number; previous: number };
    backlogCleared: { current: number; previous: number };
    daysLogged: { current: number; previous: number };
  };
  backlogTrend: BacklogTrendPoint[];
  hoursSeries: HoursSeriesPoint[];
  slipReasons: SlipReasonStat[];
  testPerformance: TestScorePoint[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: "success" | "error" | "info";
}
