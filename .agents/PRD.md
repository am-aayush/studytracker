# Product Requirements Document (PRD)

## 1. Overview
**Product Name:** ArjunaTrack (JEE Study Tracker & Parent Monitoring Portal)  
**Target Users:**
- **Student (1 user):** Class 11 student enrolled in the PW Arjuna JEE batch, working to stay consistent with daily classes while clearing an initial ~60-hour lecture backlog.
- **Admin / Parent (1 user):** Parent/elder sibling monitoring study consistency, backlog burn-down, daily task completion, and batch test performance.

## 2. Core Objectives
1. Make daily planning and end-of-day reporting effortless (< 2 minutes/day).
2. Make backlog reduction transparent and measurable (hours remaining, trend up/down).
3. Track PW Arjuna JEE Class 11 chapters with variable lecture counts cleanly.
4. Give the Admin clear visibility into *what* was done, *whether backlog is shrinking*, and *why* tasks were missed.

---

## 3. Authentication & Access Control
- **Simple PIN-based login** with a clean role toggle: `Student` | `Admin`.
- **Admin PIN:** Seeded via environment variable / `prisma/seed.ts` (stored hashed with `bcryptjs`).
- **Student PIN:** Created and updated by the Admin inside the Admin Settings view (stored hashed with `bcryptjs`).
- **Session:** Signed JWT stored in an `HttpOnly` cookie (or Bearer token if configured), enforcing `ADMIN` and `STUDENT` role guards on all protected API routes.
- No email/password registration, OAuth, or forgot-password flows.

---

## 4. Functional Requirements

### 4.1 Subject & Chapter Management (PW Arjuna Class 11)
- **Admin-Seeded Curriculum:** Subjects (`Physics`, `Chemistry`, `Mathematics`) and Class 11 chapters are seeded by the Admin from the PW Arjuna batch schedule. Admin can also add/edit chapters from the Admin panel if the schedule changes.
- **Variable Lecture Count (Student-Configured):** Because lecture counts vary widely per chapter (e.g., 10 to 30 lectures):
  - Chapters start in `NOT_STARTED` status.
  - When the student starts studying a chapter, she marks it `IN_PROGRESS` and sets/updates `totalLectures`.
  - As she completes lectures (either via Daily Tasks or direct quick increment), `completedLectures` updates.
  - When she marks a chapter `COMPLETED` (closed), a quick one-field confirmation records `recordedLectureCount` (defaulting to `totalLectures` or `completedLectures`, editable in one click) and timestamps `closedAt`.

### 4.2 Daily Study Planner & Tracker
- **Daily Plan per Date:** One `DailyPlan` record per calendar date (`YYYY-MM-DD`).
- **Task Categories & Smart Linking:**
  1. `LIVE_CLASS` — Today's PW batch lecture. Requires **Subject -> Chapter** selection (and optional `lectureCount`, default `1`).
  2. `BACKLOG_CLASS` — Clearing pending backlog lectures. Requires **Subject -> Chapter** selection + **linked Backlog Item** (or creates/updates backlog hours for that chapter).
  3. `DPP_PRACTICE` — Daily Practice Problems / PYQs / sheets. Optional **Subject -> Chapter**.
  4. `REVISION` — Notes, formulas, or test revision. Optional **Subject -> Chapter**.
  5. `TEST` — Batch test or mock test. Optional **Subject**.
  6. `GENERAL` — Any other study task (NCERT, mistake notebook, etc.). Free-text title.
- **Planned vs. Actual Tracking:**
  - Each task stores `plannedHours` (decimal, e.g., `1.5`) and `actualHours` (default `0`).
  - **Task Statuses:** `PENDING`, `PARTIAL`, `COMPLETED`.
  - When marking `PARTIAL`, the student enters `actualHours` spent.
  - When marking `PENDING` or `PARTIAL`, an optional one-tap `slipReason` tag can be attached (`Distraction / Reels`, `Underestimated Time`, `Hard Topic`, `Schedule Clash`, `Low Energy`).
- **Automatic Sync Rules:**
  - Marking a `LIVE_CLASS` task `COMPLETED` increments `Chapter.completedLectures` by `task.lectureCount` (and auto-moves chapter from `NOT_STARTED` to `IN_PROGRESS` if needed).
  - Marking a `BACKLOG_CLASS` task `COMPLETED` (or logging `actualHours` on `PARTIAL`) automatically reduces the linked `BacklogItem`'s remaining hours/lectures and marks it `COMPLETED` when remaining reaches `0`.
- **End-of-Day Reflection (`dailyNote`):** Single optional short text field per day explaining blockers, distractions, or main win.

### 4.3 Backlog Management
- Dedicated view showing **Total Pending Backlog Hours** (starting ~60h) and **Net Weekly Change** (increasing vs. decreasing).
- Backlog items are grouped by **Subject -> Chapter** and store:
  - `title` (e.g., "Lectures 4-6: Friction & Circular Motion")
  - `pendingLectures` (integer)
  - `remainingHours` (float) & `initialHours` (float)
  - `status` (`PENDING`, `IN_PROGRESS`, `COMPLETED`)
- Student (or Admin) can add new missed lectures to backlog or mark items completed manually, in addition to automatic updates from `BACKLOG_CLASS` daily tasks.
- Every backlog addition or completion writes a lightweight snapshot/event (`BacklogLog`) so backlog growth vs. reduction charts remain accurate over time.

### 4.4 Test & Assessment Tracker
- Lean record of PW Arjuna batch tests:
  - `name` (e.g., "Arjuna JEE Minor Test 04")
  - `testDate`
  - `attended` (`boolean`)
  - `marksObtained` (`float | null`, required when `attended = true`)
  - `totalMarks` (`float`, e.g., `300`)
  - `notes` (`string | null` — quick takeaway on silly mistakes or weak chapters)
- Automatically calculates score percentage and displays test attendance rate and score history.

### 4.5 Student Analytics Dashboard
- Clean, readable Recharts visualizations:
  1. **Planned vs. Actual Study Hours** (7-day & 30-day bar chart).
  2. **Task Completion Breakdown** (`Completed` vs. `Partial` vs. `Pending`).
  3. **Backlog Burn-Down Curve** (remaining backlog hours over time).
  4. **Subject & Chapter Progress** (chapters completed & lectures done per subject).
  5. **Study Streak & Consistency** (consecutive logged days).

### 4.6 Admin Panel (Parent Dashboard)
- High-signal monitoring view designed for quick 2-minute check-ins:
  - **KPI Summary Cards:** Current Pending Backlog Hours (with +/- weekly delta), Weekly Study Hours (Planned vs. Actual), Task Completion Rate %, Test Attendance %, Current Streak / Missed Log Alert.
  - **Charts:** Backlog Accumulation vs. Completion Trend, Daily/Weekly Study Consistency, Planned vs. Actual Hours, Test Score Progression.
  - **Daily Logs & Slippage Inspector:** Pick any date to view planned tasks, `PARTIAL`/`PENDING` slip reasons, and the student's `dailyNote`.
  - **Curriculum & Settings:** Add/edit seeded chapters and set/reset the Student PIN.

---

## 5. Explicit Non-Goals (Out of Scope for v1)
- Complex Pomodoro timers or gamified XP/badges.
- Offline conflict-resolution sync queues (PWA is for installability and fast UI loading).
- Multi-student SaaS architecture or email/SMS notifications.
- Video player embedding or file/PDF uploads.
