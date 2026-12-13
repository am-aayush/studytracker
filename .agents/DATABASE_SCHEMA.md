# Database Schema & Seed Strategy

## 1. Prisma Schema (`backend/prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

enum Role {
  ADMIN
  STUDENT
}

enum ChapterStatus {
  NOT_STARTED
  IN_PROGRESS
  COMPLETED
}

enum TaskCategory {
  LIVE_CLASS
  BACKLOG_CLASS
  DPP_PRACTICE
  REVISION
  TEST
  GENERAL
}

enum TaskStatus {
  PENDING
  PARTIAL
  COMPLETED
}

enum BacklogStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
}

model Account {
  id        String   @id @default(cuid())
  role      Role     @unique
  name      String
  pinHash   String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Subject {
  id        String    @id @default(cuid())
  name      String    @unique
  code      String    @unique // PHY, CHEM, MATH
  sortOrder Int       @default(0)
  chapters  Chapter[]
  createdAt DateTime  @default(now())
}

model Chapter {
  id                   String        @id @default(cuid())
  subjectId            String
  subject              Subject       @relation(fields: [subjectId], references: [id], onDelete: Cascade)
  title                String
  sortOrder            Int           @default(0)
  status               ChapterStatus @default(NOT_STARTED)
  totalLectures        Int?          // Configured by student when starting chapter
  completedLectures    Int           @default(0)
  recordedLectureCount Int?          // Confirmed/recorded when chapter is marked COMPLETED
  startedAt            DateTime?
  closedAt             DateTime?
  tasks                StudyTask[]
  backlogItems         BacklogItem[]
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt

  @@unique([subjectId, title])
  @@index([subjectId, status])
}

model DailyPlan {
  id        String      @id @default(cuid())
  date      DateTime    @unique @db.Date // Stored as YYYY-MM-DD
  dailyNote String?     // End-of-day reflection / reason for slippage or wins
  tasks     StudyTask[]
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt

  @@index([date])
}

model StudyTask {
  id            String       @id @default(cuid())
  dailyPlanId   String
  dailyPlan     DailyPlan    @relation(fields: [dailyPlanId], references: [id], onDelete: Cascade)
  title         String
  category      TaskCategory
  chapterId     String?
  chapter       Chapter?     @relation(fields: [chapterId], references: [id], onDelete: SetNull)
  backlogItemId String?
  backlogItem   BacklogItem? @relation(fields: [backlogItemId], references: [id], onDelete: SetNull)
  lectureCount  Int          @default(1) // Used for LIVE_CLASS / BACKLOG_CLASS sync
  plannedHours  Float        @default(1.0)
  actualHours   Float        @default(0.0)
  status        TaskStatus   @default(PENDING)
  slipReason    String?      // Optional quick tag when PENDING or PARTIAL
  syncedToTrack Boolean      @default(false) // Prevents double-incrementing chapter lectures
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  @@index([dailyPlanId])
  @@index([chapterId])
  @@index([backlogItemId])
}

model BacklogItem {
  id              String        @id @default(cuid())
  chapterId       String
  chapter         Chapter       @relation(fields: [chapterId], references: [id], onDelete: Cascade)
  title           String        // e.g., "Lectures 1-4: Kinematics Basics"
  pendingLectures Int           @default(1)
  initialHours    Float
  remainingHours  Float
  status          BacklogStatus @default(PENDING)
  tasks           StudyTask[]
  logs            BacklogLog[]
  createdAt       DateTime      @default(now())
  completedAt     DateTime?
  updatedAt       DateTime      @updatedAt

  @@index([chapterId, status])
}

model BacklogLog {
  id                String       @id @default(cuid())
  backlogItemId     String?
  backlogItem       BacklogItem? @relation(fields: [backlogItemId], references: [id], onDelete: SetNull)
  deltaHours        Float        // Positive = backlog added, Negative = backlog cleared
  totalAfterChange  Float        // Snapshot of total pending backlog hours after this change
  reason            String?      // e.g., "Added missed lecture" or "Cleared via daily task"
  loggedAt          DateTime     @default(now())

  @@index([loggedAt])
}

model TestRecord {
  id            String   @id @default(cuid())
  name          String
  testDate      DateTime @db.Date
  attended      Boolean  @default(true)
  marksObtained Float?
  totalMarks    Float    @default(300)
  notes         String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([testDate])
}
```

---

## 2. Seed Data Strategy (`backend/prisma/seed.ts`)
The seed script must be **idempotent** (`upsert` everywhere) so it can be re-run safely when updating the batch schedule:

1. **Accounts:**
   - `ADMIN` account hashed from `process.env.SEED_ADMIN_PIN || "1234"`.
   - `STUDENT` account hashed from `process.env.SEED_STUDENT_PIN || "0000"` (only created if missing, so re-seeding does not overwrite a PIN changed by Admin).
2. **PW Arjuna JEE Class 11 Subjects & Initial Chapters:**
   - **Physics (`PHY`):** Basic Maths & Vectors, Units & Measurements, Motion in a Straight Line, Motion in a Plane, Laws of Motion, Work Energy & Power, Centre of Mass & Collisions, Rotational Motion, Gravitation, Mechanical Properties of Solids, Mechanical Properties of Fluids, Thermal Properties of Matter, Kinetic Theory of Gases, Thermodynamics, Oscillations (SHM), Waves.
   - **Chemistry (`CHEM`):** Some Basic Concepts of Chemistry, Structure of Atom, Classification of Elements & Periodicity, Chemical Bonding & Molecular Structure, States of Matter, Thermodynamics, Chemical Equilibrium, Ionic Equilibrium, Redox Reactions, Organic Chemistry: Basic Principles & GOC, Isomerism, Hydrocarbons, p-Block Elements.
   - **Mathematics (`MATH`):** Basic Mathematics & Inequalities, Sets, Relations & Functions, Trigonometric Functions, Trigonometric Equations, Quadratic Equations, Complex Numbers, Sequence & Series, Permutations & Combinations, Binomial Theorem, Straight Lines, Circles, Conic Sections (Parabola, Ellipse, Hyperbola), Limits & Derivatives, Statistics, Probability.

*(Admin can customize `seed.ts` directly from the official PW Arjuna JEE Class 11 planner PDF before first deployment.)*
