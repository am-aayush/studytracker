# Development Milestones & Implementation Roadmap

Follow these phases in order. Do not advance to the next phase until all acceptance criteria for the current phase pass.

---

## Phase 2: UI Generation via Figma Make
**Goal:** Generate the complete interactive UI prototype using the finalized Figma Make prompt.
- [ ] Generate all views: PIN Login, Student Workspace (Today's Plan, Backlog, Chapters, Tests, Analytics), Admin Workspace (Parent Overview, Daily Logs Inspector, Curriculum & Settings).
- [ ] Export the generated Vite/React/Tailwind project into `frontend/`.
- [ ] Verify mobile and desktop responsiveness in the browser.

---

## Phase 3: Frontend Refactoring & Modularization
**Goal:** Turn Figma Make output into a clean, maintainable strict-TypeScript frontend.
- [ ] Enable `"strict": true` in `frontend/tsconfig.json` and fix all type errors.
- [ ] Split monolithic `App.tsx` into `layouts/`, `pages/`, `features/`, `components/ui/`, `components/charts/`, `store/`, and `services/`.
- [ ] Set up `react-router-dom` with `RoleGuard` (`STUDENT` vs `ADMIN` routes).
- [ ] Set up Zustand `authStore` and `uiStore` (active date, toasts).
- [ ] Configure `vite-plugin-pwa` with manifest and icons.
- **Acceptance Criteria:** `npm run build` and `npx tsc --noEmit` pass cleanly with zero `any` types and all screens navigable using mock service adapters.

---

## Phase 4: Backend Development & Full Integration

### Milestone 4.1 — Backend Bootstrap, Database & Auth
- [ ] Initialize `backend/` (Express, TypeScript strict, Zod, Prisma, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`).
- [ ] Configure Supabase PostgreSQL connection (`DATABASE_URL` & `DIRECT_URL`) and run initial Prisma migration.
- [ ] Implement `prisma/seed.ts` with Admin PIN, initial Student PIN, and PW Arjuna JEE Class 11 subjects & chapters.
- [ ] Build `/api/auth` (`login`, `me`, `logout`, `student-pin`) and `authMiddleware` + `roleGuard`.
- **Acceptance Criteria:** Admin and Student can log in via PIN toggle, persist session across refresh, and Admin can change Student PIN.

### Milestone 4.2 — Curriculum, Planner & Backlog Core APIs
- [ ] Implement `/api/curriculum` (list subjects/chapters, Admin add chapter, Student start chapter with `totalLectures`, update progress, close chapter with `recordedLectureCount`).
- [ ] Implement `/api/backlog` (list with total pending hours, add/update/delete, automatic `BacklogLog` tracking).
- [ ] Implement `/api/planner` (get/init by date, category-aware task creation with `Subject -> Chapter` & `BacklogItem` linking, `PENDING`/`PARTIAL`/`COMPLETED` updates, `slipReason`, `dailyNote`).
- [ ] Implement transactional sync: completing `LIVE_CLASS` increments chapter lectures; completing/updating `BACKLOG_CLASS` reduces linked `BacklogItem` hours and logs `BacklogLog`.
- **Acceptance Criteria:** End-to-end daily workflow updates DB accurately with zero double-counting.

### Milestone 4.3 — Tests & Analytics APIs
- [ ] Implement `/api/tests` CRUD + attendance and score percentage stats.
- [ ] Implement `/api/analytics/student` and `/api/analytics/admin` returning Recharts-ready time series (Planned vs. Actual hours, Task Completion breakdown, Backlog Burn-Down curve, Subject progress, Streak & Missed-Log alerts).
- **Acceptance Criteria:** All Student and Admin charts render live PostgreSQL data accurately across 7-day and 30-day ranges.

### Milestone 4.4 — Frontend-Backend Wiring
- [ ] Replace mock adapters in `frontend/src/services/` with real API calls.
- [ ] Add loading skeletons, empty states, and clean error toasts.
- [ ] Verify date handling across IST timezone (`YYYY-MM-DD`).
- **Acceptance Criteria:** Full user journey tested for both Student and Admin roles with zero console errors.

---

## Phase 5: Dockerization & VPS Deployment
**Goal:** Package and deploy cleanly on VPS with Docker Compose.
- [ ] Create multi-stage `backend/Dockerfile` (build TS -> run `dist/server.js` + Prisma client).
- [ ] Create multi-stage `frontend/Dockerfile` (Vite build -> `nginx:alpine` with SPA fallback + `/api` proxy).
- [ ] Create root `docker-compose.yml` connecting `frontend` and `backend` with healthchecks and `.env` injection.
- [ ] Document one-command VPS deployment & database migration commands (`prisma migrate deploy` + `prisma db seed`).
- **Acceptance Criteria:** `docker compose up --build -d` launches the complete PWA cleanly and passes healthchecks on the VPS.
