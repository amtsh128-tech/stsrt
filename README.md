# TaskFlow — Midnight Aurora

> **Plan Smarter. Work Better. Achieve More.**
> A production-grade, bilingual (EN / FA · RTL) productivity platform with a glassmorphic aurora design system.

TaskFlow is a complete SaaS product — marketing site, authentication, task management, kanban, calendar, analytics, reporting, notes, notifications and settings — built as a single Next.js App Router application with strict TypeScript.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

### Demo workspace

The landing page and sign-in screen both expose **“Explore the live demo”**, which signs you into a fully seeded workspace instantly.

| Field    | Value                |
| -------- | -------------------- |
| Email    | `demo@taskflow.app`  |
| Password | `demo1234`           |

You can also register a fresh account — new workspaces are seeded with a small starter set so the product never looks empty.

## Scripts

| Command             | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Dev server on `0.0.0.0:3000`             |
| `npm run build`     | Production build                         |
| `npm start`         | Production server on `0.0.0.0:3000`      |
| `npm run typecheck` | `tsc --noEmit` (strict)                  |
| `npm run lint`      | ESLint (Next core-web-vitals + TS rules) |
| `npm run db:generate` | Generate the Prisma client (optional)  |
| `npm run db:push`   | Push the PostgreSQL schema (optional)    |

---

## What's inside

### Experience surface

- **Landing page** — aurora hero with a live product preview, feature bento, benefits, analytics showcase, testimonials, pricing with annual toggle, FAQ accordion, newsletter capture and a full footer.
- **Auth** — split-screen login with password visibility, remember-me, demo entry, honest social placeholders; registration with Zod validation, password strength meter and verification state; password recovery with a generic confirmation state.
- **Dashboard** — personalised greeting, four animated KPI cards, weekly activity area chart, goal/streak ring, status donut, today's focus list with inline quick-add, upcoming deadlines, team workload and a recent-activity timeline.
- **Tasks** — full CRUD, debounced-feel search, multi-select bulk actions, status/priority/tag filters, six sort modes, overdue filter, archive & restore, subtasks, tags, projects, assignees.
- **Kanban** — four columns with `@dnd-kit` pointer **and** keyboard dragging, drag overlay, per-column creation, assignee/project filters.
- **Calendar** — month, week and day views, native drag-to-reschedule, per-day creation, unscheduled backlog, agenda.
- **Analytics** — 7/30/90-day ranges, completion velocity, priority mix, project performance, 12-week activity heatmap and data-driven insights (peak day, review bottlenecks, deadline risk).
- **Reports** — custom date ranges and presets, three report types, weekly breakdown, task register, **real CSV export** and **PDF via print stylesheet**.
- **Notes** — create/edit/delete, pinning, search, colour coding, word counts. 
- **Notifications** — all/unread views, mark read, dismiss, notification preference switches wired to the server.
- **Profile** — avatar upload (2 MB guard), personal information, password rotation, typed-confirmation account deletion.
- **Settings** — light/dark/system themes, EN/FA with instant RTL mirroring, timezone, notification matrix, session revocation, JSON export, workspace reset, plan card.

### Design system

- **Midnight Aurora** palette, glass surfaces (`blur + saturate + hairline + ambient shadow`), layered radial aurora orbs, subtle noise, gradient accents.
- Full token foundation: 20px+ radii, semantic colour variables, theme-aware charts, focus rings, tabular numerals.
- Motion: entrance reveals, hover elevation, animated charts, task completion feedback — all disabled under `prefers-reduced-motion` **and** the in-app reduce-motion preference.
- Mobile-first responsive layouts from 375 px (drawer navigation, adaptive grids, scrollable board).

### Internationalisation

- Complete English and Persian dictionaries, type-safe: every key must exist in both languages.
- `dir`/`lang` applied server-side from a cookie — no flash of wrong direction.
- Persian calendar and numerals through `Intl`, Vazirmatn typography, logical CSS properties (`ps-*`, `me-*`, `start-*`) throughout.
- Preference persisted to the account **and** a cookie, so SSR matches the client.

### Engineering

- **Strict TypeScript**, no `any` in feature code.
- Route handlers validate every payload with **Zod**, authorise server-side from the session cookie, and never trust the client.
- Sessions use HTTP-only, same-site cookies; passwords hashed with **scrypt** (`crypto.scryptSync` + per-password salt, timing-safe compare).
- **Optimistic updates** via SWR with rollback on failure, toasts on both paths.
- Middleware guards app routes; server layouts re-verify the session; API routes return `401` for unauthenticated calls.
- Accessibility: semantic landmarks, skip link, labelled controls, visible focus, `aria-pressed`/`aria-expanded`/`role="progressbar"`, keyboard-operable menus, dialogs and drag-and-drop.

---

## Data layer

To keep the deliverable runnable with **zero infrastructure**, the reference runtime persists to a typed JSON store (`.data/taskflow.json`, created on first boot) behind the same repository interface you would use with a database:

```
src/lib/db.ts        ← repository: users, sessions, tasks, notes, notifications, activities, settings
src/lib/seed.ts      ← demo workspace + new-user seed
src/lib/types.ts     ← shared domain models
prisma/schema.prisma ← production PostgreSQL schema (User, Account, Session, VerificationToken,
                        Task, Subtask, Category, Tag, TaskTag, Notification, Note, Activity, UserSettings)
```

Everything the UI shows is computed from that real data — charts, streaks, insights and reports included. Swapping the repository for Prisma + Auth.js is a layer change, not a UI change; the schema and enums already match.

### Environment

Copy `.env.example` → `.env.local` when wiring PostgreSQL/OAuth. The demo runs without any environment variables.

---

## Project structure

```
src/
├── app/
│   ├── (auth)/{login,register,forgot-password}/
│   ├── (app)/{dashboard,tasks,calendar,board,analytics,reports,notes,notifications,profile,settings}/
│   ├── api/{auth,me,tasks,notes,notifications,activities,categories,team,settings,workspace}/
│   ├── layout.tsx · page.tsx · error.tsx · not-found.tsx · globals.css
├── components/
│   ├── auth/ · charts/ · dashboard/ · landing/ · layout/ · providers/ · tasks/ · ui/
├── hooks/
└── lib/{auth,db,seed,types,metrics,validations,i18n,fetcher,utils,constants,nav}.ts
```

---

## Keyboard shortcuts

| Shortcut | Action                    |
| -------- | ------------------------- |
| `⌘K` / `Ctrl K` | Command palette    |
| `/`      | Command palette           |
| `N`      | New task                  |
| `↑ ↓ ↵`  | Navigate palette results  |
| `Esc`    | Close dialog / palette    |

Built with Next.js 15, React 19, Tailwind CSS 3, Radix UI primitives, Recharts, SWR, dnd-kit, React Hook Form, Zod, Lucide and Sonner.
