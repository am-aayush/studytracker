# StudyTracker — VPS Deployment Guide

## Prerequisites
- Ubuntu 22.04+ VPS with Docker and Docker Compose v2 (`docker compose version`)
- A Supabase PostgreSQL project (`DATABASE_URL` with PgBouncer port `6543`, `DIRECT_URL` on port `5432`)

## 1. Configure Environment Variables
```bash
cp .env.example .env
nano .env
```
Set your Supabase `DATABASE_URL`, `DIRECT_URL`, a strong `JWT_SECRET` (32+ chars), `CORS_ORIGIN`, and initial `SEED_ADMIN_PIN` / `SEED_STUDENT_PIN`.

## 2. Build and Launch Containers
```bash
docker compose up --build -d
```

## 3. Run Database Migrations & Seed Curriculum
Run Prisma migrations and seed the Admin/Student accounts + PW Arjuna JEE Class 11 subjects and chapters:
```bash
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npx tsx prisma/seed.ts
```

## 4. Verify Health
```bash
docker compose ps
curl -s http://localhost:${FRONTEND_PORT:-8080}/api/health
```

## 5. Reverse Proxy / SSL (Recommended)
Point Caddy or host Nginx with Certbot at `127.0.0.1:8080` (or `FRONTEND_PORT`) so cookies and PWA service workers run over HTTPS.
