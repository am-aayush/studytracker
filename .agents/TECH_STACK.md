# Technology Stack & Tooling

## 1. Frontend (`frontend/`)
- **Framework:** React 18+ with Vite 5+
- **Language:** TypeScript (`"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`)
- **Styling:** Tailwind CSS v3/v4 + `lucide-react` for clean, lightweight icons
- **Routing:** `react-router-dom` v6+
- **State Management:** Zustand (lightweight auth state, active date filter, global toast/UI state)
- **Charts & Visualizations:** Recharts (ResponsiveContainer, BarChart, AreaChart, LineChart, PieChart)
- **Forms & Validation:** Lightweight controlled forms or `react-hook-form` + `zod`
- **PWA Support:** `vite-plugin-pwa` configured for installable mobile/desktop app (`display: "standalone"`), theme color, app icons, and static asset caching (network-first for `/api/*` so monitoring data is always fresh).

## 2. Backend (`backend/`)
- **Runtime:** Node.js 20 LTS
- **Framework:** Express.js 4+
- **Language:** TypeScript (`"strict": true`) with `tsx` for dev and `tsc` for production builds
- **Validation:** Zod (request body, query params, and environment variables)
- **ORM:** Prisma ORM (`@prisma/client` + `prisma` CLI)
- **Database:** Supabase (PostgreSQL 15+)
- **Security & Auth:**
  - `bcryptjs` for hashing Admin & Student PINs
  - `jsonwebtoken` + `cookie-parser` for `HttpOnly` cookie sessions
  - `helmet`, `cors` (with `credentials: true`), `express-rate-limit`

## 3. Infrastructure & Deployment
- **Containerization:** Docker (multi-stage builds for both `frontend` and `backend`) + Docker Compose
- **Web Server (Frontend):** `nginx:alpine` serving the Vite build and reverse-proxying `/api` to the backend container
- **Target Host:** Linux VPS (Ubuntu) running Docker Compose behind SSL (Caddy or Nginx/Certbot)

## 4. Required Environment Variables (`.env.example`)
```env
# Backend
PORT=4000
NODE_ENV=production
DATABASE_URL="postgresql://user:pass@host:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://user:pass@host:5432/postgres"
JWT_SECRET="replace-with-strong-32-char-secret"
CORS_ORIGIN="http://localhost:5173"
SEED_ADMIN_PIN="1234"
SEED_STUDENT_PIN="0000"

# Frontend
VITE_API_BASE_URL="/api"
```
