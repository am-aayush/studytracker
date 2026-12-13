# StudyTracker

A fast, low-friction daily study tracker and parent monitoring portal built for Class 11 JEE preparation (PW Arjuna JEE). Designed so daily planning and end-of-day reporting take under 2 minutes per day, paired with a clean parent/admin dashboard.

## Features

### Student Workspace
- **Today's Plan:** Date-navigable daily planner supporting `LIVE_CLASS`, `BACKLOG_CLASS`, `DPP_PRACTICE`, `REVISION`, `TEST`, and `GENERAL` tasks with `Pending` / `Partial` / `Done` status toggles, actual hours, slip reasons, and end-of-day reflections.
- **Automatic Transactional Sync:** Completing a `LIVE_CLASS` task increments chapter lecture progress; logging hours on a `BACKLOG_CLASS` task reduces linked backlog hours and logs a `BacklogLog` snapshot.
- **Backlog Manager:** Tracks total pending backlog hours, subject-wise breakdown, and weekly delta.
- **Chapters:** Subject-wise chapter tracker (`Physics`, `Chemistry`, `Mathematics`) with variable lecture counts, start/increment/close workflows.
- **Tests & Analytics:** Assessment history with attendance & score percentages, plus Recharts visualizations (Planned vs. Actual Hours, Backlog Burn-Down, Task Breakdown, Subject Progress).

### Admin / Parent Portal
- **Overview Dashboard:** KPI cards (pending backlog, weekly study hours, task completion rate, test attendance & average), weekly comparison, slip-reason breakdown, and missed-reflection alerts.
- **Daily Logs Inspector:** 7-day calendar strip to inspect daily tasks, slip reasons, and reflections read-only.
- **Curriculum & Profile Settings:** Manage Student name, Student PIN, and seeded chapters.

## Tech Stack

- **Frontend:** React 19, TypeScript (strict), Vite, Tailwind CSS v4, React Router, Zustand, Recharts, `react-hot-toast`, `vite-plugin-pwa`
- **Backend:** Node.js 20, Express, TypeScript (strict), Prisma ORM, Zod, `bcryptjs`, `jsonwebtoken` (`HttpOnly` cookies), `helmet`, `cors`, `express-rate-limit`
- **Database:** PostgreSQL (Supabase)
- **Deployment:** Docker Compose (`nginx:alpine` frontend + `node:20-alpine` backend)

## Project Structure

```text
studytracker/
├── frontend/          # React + Vite PWA SPA + Nginx config
├── backend/           # Express + Prisma REST API
├── docker-compose.yml # Production multi-container setup
└── DEPLOY.md          # VPS deployment instructions
```

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env   # Fill in Supabase DATABASE_URL & DIRECT_URL
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Production Deployment (Docker)

See [DEPLOY.md](DEPLOY.md) for full VPS deployment instructions using `docker compose up --build -d`.
