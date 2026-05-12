# InterLink

An AI productivity assistant that helps users manage notes, reminders, medications, tasks, and calendar events — built for both younger professionals and older adults.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/interlink run dev` — run the web frontend (port 25443)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, framer-motion, Poppins + Inter fonts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle table definitions (notes, reminders, medications, tasks, events)
- `artifacts/api-server/src/routes/` — Express route handlers (notes, reminders, medications, tasks, events, dashboard)
- `artifacts/interlink/src/pages/` — React pages (dashboard, notes, reminders, medications, tasks, calendar, ai-assistant, settings)
- `artifacts/interlink/src/components/layout.tsx` — Sidebar + bottom nav layout

## Architecture decisions

- Contract-first OpenAPI spec gates all codegen; never write API types by hand
- Dashboard summary and upcoming endpoints are separate aggregation endpoints for polish
- All routes are registered under `/api` prefix, handled by the API server
- Frontend uses `@workspace/api-client-react` generated hooks exclusively — no manual fetch calls
- Glassmorphism design with indigo/cyan/amber/emerald color system

## Product

InterLink helps users organize notes, schedule reminders and alarms, track medications, manage tasks with priorities, and view calendar events — all in one AI-assisted interface. The dashboard gives a live summary and "next 24 hours" feed at a glance.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, always re-run codegen: `pnpm --filter @workspace/api-spec run codegen`
- Body schema names must be entity-shaped (e.g. `NoteInput`) not operation-shaped (e.g. `CreateNoteBody`) to avoid TS2308 collisions
- Run `pnpm --filter @workspace/db run push` after any DB schema changes before testing

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
