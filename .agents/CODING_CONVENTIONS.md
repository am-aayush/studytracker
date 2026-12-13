# Coding Conventions & Engineering Guidelines

## 1. TypeScript Rules (Frontend & Backend)
- Strict mode enabled (`"strict": true`) in both `frontend/tsconfig.json` and `backend/tsconfig.json`.
- **Never use `any`.** Use explicit interfaces, discriminated unions, or `unknown` with Zod parsing.
- Keep API request/response DTOs strongly typed and aligned between `backend/src/modules/*/schema.ts` and `frontend/src/types/`.

## 2. Figma Make Refactoring Rules (Phase 3)
Figma Make often outputs large monolithic files (`App.tsx`) with hardcoded mock data. During Phase 3:
1. **Preserve the visual design & layout** (colors, spacing, typography, Recharts styling, responsive behavior).
2. **Decompose immediately** into `layouts/`, `pages/`, `features/<domain>/`, and `components/ui/`.
3. **Zero business logic in UI components:** Move state to Zustand (`store/`) or custom hooks (`hooks/`), and API calls to `services/`.
4. **Replace all mock arrays** with typed service calls and proper loading/empty/error states.
5. Keep each component file concise (< 200 lines where practical).

## 3. Backend Patterns (Express + Prisma + Zod)
- Follow **Route -> Validation Middleware -> Controller -> Service -> Prisma** layering per module.
- Never put Prisma queries inside route handlers or controllers.
- Use a single centralized `errorHandler.ts` returning consistent JSON:
  ```json
  { "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
  ```
- Success responses use:
  ```json
  { "success": true, "data": { ... } }
  ```
- Use `prisma.$transaction` whenever a task update mutates both `StudyTask` and `Chapter` or `BacklogItem`.
- Always normalize calendar dates to UTC `YYYY-MM-DD` for `DailyPlan.date` and `TestRecord.testDate` to avoid timezone off-by-one bugs (especially IST `+05:30` vs UTC).

## 4. UI & UX Principles
- **Speed over flair:** Every common student action (add task, mark Completed/Partial, log backlog) must complete in <= 3 taps/clicks.
- **Mobile-first ergonomics:** Student likely logs updates from a phone or tablet; Admin checks from phone or laptop. Use bottom navigation on mobile and a clean sidebar on desktop.
- **Clear status color semantics:**
  - `Completed` / Backlog Decreasing: Emerald/Green
  - `Partial` / Moderate Warning: Amber
  - `Pending` / Backlog Increasing / Missed Log: Rose/Red
  - `Live Class` / Primary Action: Indigo/Slate

## 5. Git & Hygiene
- Keep `.env` out of version control; always maintain `.env.example`.
- Use clear commit prefixes: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`.
- Verify `npm run build` and `tsc --noEmit` pass in both `frontend/` and `backend/` at the end of every milestone.
