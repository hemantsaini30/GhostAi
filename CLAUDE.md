# Ghost AI

Real-time collaborative system design workspace: users describe a system in plain English, an AI agent maps it onto a shared canvas, collaborators refine it, and the app generates a Markdown technical spec from the graph.

@AGENTS.md

## Stack

Next.js 16 (App Router, React 19, breaking changes vs. older versions — read `node_modules/next/dist/docs/` before writing Next code), TypeScript strict, Tailwind 4, Clerk (auth), Prisma 7 + PostgreSQL, Liveblocks + React Flow (`@xyflow/react`) for the canvas, Vercel Blob (snapshots/specs), Trigger.dev v4 (background tasks).

## Commands

- `npm run dev` — start Next dev server
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint
- `npx tsc --noEmit` — typecheck
- `npm run trigger:dev` — run Trigger.dev tasks locally (needs `TRIGGER_SECRET_KEY`, `TRIGGER_PROJECT_REF` in `.env.local`)
- `npm run trigger:deploy` — deploy Trigger.dev tasks

## Layout

- `app/` — routes (`api/liveblocks-auth`, `api/projects`, `editor`, `sign-in`, `sign-up`)
- `components/` — `auth`, `editor`, `ui` (shadcn)
- `lib/` — shared modules (prisma, liveblocks, project access/input helpers, API responses)
- `trigger/` — Trigger.dev tasks; config in `trigger.config.ts`
- `prisma/` — schema; generated client in `lib/generated/prisma` (gitignored)
- `context/` — product, architecture, UI, and standards docs; `context/feature-specs/` has per-feature specs

## Rules

- Read the `context/` files listed in `AGENTS.md` before architectural decisions; update `context/progress-tracker.md` after each meaningful change.
- Default to Server Components; add `"use client"` only when needed.
- Validate input at API boundaries; enforce auth and project ownership before any mutation; keep route handlers thin.
- Long-running work (AI generation, spec generation) goes in Trigger.dev tasks, not request handlers.
- Metadata in Postgres via Prisma; canvas snapshots and specs in Vercel Blob, with only the URL stored in Prisma.
- Style with design tokens from `globals.css` (`bg-base`, `text-copy-primary`, …) — no raw Tailwind color classes or hex values.
- Avoid `any`; use `interface` for object contracts.
- Never commit `.env*` files.
