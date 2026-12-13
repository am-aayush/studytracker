# System Architecture

## 1. High-Level Architecture
A clean two-tier full-stack web application containerized with Docker Compose:

- **Frontend (`frontend/`):** React + Vite + TypeScript (strict) SPA with PWA manifest, served via Nginx in production. Communicates with backend strictly over `/api/*` JSON endpoints.
- **Backend (`backend/`):** Node.js + Express + TypeScript (strict) REST API using Zod for input validation and Prisma ORM for PostgreSQL access.
- **Database:** Supabase (managed PostgreSQL), connected via Prisma connection strings (`DATABASE_URL` with PgBouncer pooling + `DIRECT_URL` for migrations).

```text
[Student / Parent Browser (PWA)]
            |
            | HTTPS (Nginx reverse proxy / static SPA)
            v
   [Frontend Container]  --->  /api/*  --->  [Backend Container (Express + TS)]
                                                      |
                                                      | Prisma ORM
                                                      v
                                            [Supabase PostgreSQL]
```

---

## 2. Repository Folder Structure

```text
jee-study-tracker/
├── .agents/
│   ├── README.md
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── TECH_STACK.md
│   ├── DATABASE_SCHEMA.md
│   ├── CODING_CONVENTIONS.md
│   └── MILESTONES.md
├── frontend/
│   ├── public/
│   │   ├── icons/                # PWA 192x192 & 512x512 icons
│   │   └── manifest.webmanifest
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/               # Reusable Button, Card, Badge, Modal, Input, Select
│   │   │   ├── charts/           # Recharts wrappers (BacklogTrendChart, PlannedVsActualChart, etc.)
│   │   │   └── auth/             # RoleGuard, PinPad
│   │   ├── features/
│   │   │   ├── planner/          # Daily task list, TaskFormModal (category-aware), ReflectionCard
│   │   │   ├── backlog/          # Backlog summary banner, BacklogList, AddBacklogModal
│   │   │   ├── curriculum/       # Subject tabs, ChapterCard, StartChapterModal, CloseChapterModal
│   │   │   ├── tests/            # Test table/cards, AddTestModal
│   │   │   ├── analytics/        # Student & Parent KPI cards and chart grids
│   │   │   └── admin/            # Parent overview, DailyLogInspector, PinSettings, ChapterAdmin
│   │   ├── hooks/                # Custom data-fetching & date hooks
│   │   ├── layouts/              # StudentLayout (mobile bottom nav + sidebar), AdminLayout
│   │   ├── pages/                # Route-level page components
│   │   ├── services/             # Axios/fetch API client + typed endpoint modules
│   │   ├── store/                # Zustand stores (authStore, uiStore)
│   │   ├── types/                # Shared frontend TS interfaces matching API contracts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts               # Seeds Admin PIN + PW Arjuna JEE Class 11 subjects/chapters
│   ├── src/
│   │   ├── config/               # env.ts (Zod-validated env vars), prisma.ts
│   │   ├── middleware/           # authMiddleware.ts, roleGuard.ts, validate.ts, errorHandler.ts
│   │   ├── modules/
│   │   │   ├── auth/             # routes, controller, service, schema
│   │   │   ├── curriculum/       # routes, controller, service, schema
│   │   │   ├── planner/          # routes, controller, service, schema
│   │   │   ├── backlog/          # routes, controller, service, schema
│   │   │   ├── tests/            # routes, controller, service, schema
│   │   │   └── analytics/        # routes, controller, service, schema
│   │   ├── utils/                # date helpers, response helpers
│   │   ├── app.ts                # Express app setup
│   │   └── server.ts             # Entry point
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml
└── .env.example
```

---

## 3. Authentication & Security Flow
1. `POST /api/auth/login` accepts `{ role: "ADMIN" | "STUDENT", pin: string }`.
2. Backend fetches `Account` by `role`, verifies `pin` against `pinHash` via `bcryptjs.compare`.
3. On success, backend issues a signed JWT (`{ accountId, role }`, 7-day expiry) in an `HttpOnly`, `SameSite=Lax` cookie (`auth_token`).
4. `GET /api/auth/me` returns `{ role, name }` for session hydration on page refresh.
5. `POST /api/auth/logout` clears the cookie.
6. `PUT /api/auth/student-pin` (protected by `requireRole("ADMIN")`) hashes and updates the Student PIN.
7. Rate-limit `/api/auth/login` (e.g., 10 attempts per 15 minutes) using `express-rate-limit` to protect the short PIN on a public VPS.

---

## 4. REST API Contract Overview

| Module | Method & Path | Role | Purpose |
|---|---|---|---|
| **Auth** | `POST /api/auth/login` | Public | PIN login with role toggle |
| | `GET /api/auth/me` | Both | Get active session role |
| | `POST /api/auth/logout` | Both | Clear session cookie |
| | `PUT /api/auth/student-pin` | Admin | Create or update Student PIN |
| **Curriculum** | `GET /api/curriculum` | Both | List all subjects with chapters & progress |
| | `POST /api/curriculum/chapters` | Admin | Add a new chapter under a subject |
| | `PATCH /api/curriculum/chapters/:id/start` | Both | Start chapter & set `totalLectures` |
| | `PATCH /api/curriculum/chapters/:id/progress` | Both | Update `totalLectures` or `completedLectures` |
| | `PATCH /api/curriculum/chapters/:id/close` | Both | Mark chapter `COMPLETED` with `recordedLectureCount` |
| **Planner** | `GET /api/planner?date=YYYY-MM-DD` | Both | Fetch or initialize `DailyPlan` + tasks for date |
| | `GET /api/planner/history?from=&to=` | Both | Fetch range of daily plans (for Admin inspector) |
| | `PATCH /api/planner/:date/note` | Student | Save/update end-of-day reflection note |
| | `POST /api/planner/:date/tasks` | Student | Create task (with category, chapterId, backlogItemId) |
| | `PATCH /api/planner/tasks/:id` | Student | Update status (`PENDING`/`PARTIAL`/`COMPLETED`), `actualHours`, `slipReason` |
| | `DELETE /api/planner/tasks/:id` | Student | Remove planned task |
| **Backlog** | `GET /api/backlog` | Both | List backlog items + total pending hours summary |
| | `POST /api/backlog` | Both | Add pending lectures/hours under a chapter |
| | `PATCH /api/backlog/:id` | Both | Update remaining hours/lectures or status |
| | `DELETE /api/backlog/:id` | Both | Delete erroneous backlog entry |
| **Tests** | `GET /api/tests` | Both | List all test records + summary stats |
| | `POST /api/tests` | Both | Record a PW batch test |
| | `PATCH /api/tests/:id` | Both | Edit test record |
| | `DELETE /api/tests/:id` | Both | Delete test record |
| **Analytics** | `GET /api/analytics/student?range=7d|30d` | Both | Student dashboard KPIs & chart series |
| | `GET /api/analytics/admin?range=7d|30d` | Admin | Parent monitoring KPIs, weekly delta, missed-log alerts |

---

## 5. Transactional Sync Rules (Backend Service Layer)
All side effects must execute inside `prisma.$transaction(...)`:
1. **Completing a `LIVE_CLASS` task:** When status transitions to `COMPLETED` (and wasn't previously `COMPLETED`), increment `Chapter.completedLectures` by `task.lectureCount` (default `1`). If `Chapter.status === 'NOT_STARTED'`, set it to `IN_PROGRESS`.
2. **Updating a `BACKLOG_CLASS` task:** When `actualHours` increases or status becomes `COMPLETED` on a task linked to `backlogItemId`, decrement `BacklogItem.remainingHours` accordingly (floor at `0`), decrement `pendingLectures` if completed, mark `BacklogItem.status = 'COMPLETED'` when `remainingHours <= 0`, and insert a `BacklogLog` entry (`deltaHours < 0`) so the backlog trend chart stays exact.
3. **Adding a `BacklogItem`:** Insert a `BacklogLog` entry (`deltaHours > 0`) recording the added hours and new total pending backlog.
