# JEE Study Tracker & Parent Monitoring Portal — `.agents/` Guide

Welcome to the `.agents/` specification package for **ArjunaTrack** (JEE Study Tracker & Parent Monitoring Portal).
This folder is the single source of truth for AI coding agents (Antigravity / Claude) and human developers.

## Project Goal
Provide a fast, low-friction daily study tracker for a Class 11 JEE student (PW Arjuna JEE batch) to eliminate lecture backlogs (~60 hours initial backlog) and maintain daily consistency, paired with a clean Parent/Admin monitoring dashboard.

## Core Design Principle
**Simple, fast, and practical.** Updating the portal should take less than 2 minutes per day so the tool never becomes a distraction itself. Avoid overengineering, unnecessary animations, or bloated features.

## Document Index
1. `PRD.md` — Product requirements, user roles, workflows, task categories, and acceptance criteria.
2. `ARCHITECTURE.md` — System architecture, frontend/backend folder layout, REST API contracts, and auth/sync rules.
3. `TECH_STACK.md` — Approved libraries, strict TypeScript setup, PWA strategy, and Docker/VPS setup.
4. `DATABASE_SCHEMA.md` — Complete Prisma schema (`schema.prisma`), data relationships, and PW Arjuna Class 11 seed strategy.
5. `CODING_CONVENTIONS.md` — Strict TypeScript, React/Zustand/Recharts, Express/Zod, and Figma Make refactoring rules.
6. `MILESTONES.md` — Step-by-step roadmap from Figma Make refactoring to backend integration and VPS deployment.

## Workflow Order for Agents
1. Read `PRD.md`, `ARCHITECTURE.md`, and `DATABASE_SCHEMA.md` before writing any code.
2. Follow `MILESTONES.md` strictly phase by phase. Do not skip refactoring before backend wiring.
3. Keep `frontend/` and `backend/` strictly separated with zero cross-folder relative imports.
4. Validate all API inputs with Zod and enforce strict TypeScript (`strict: true`, no `any`).
