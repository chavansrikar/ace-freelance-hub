# ACE Freelance Hub

A multi-campus freelancing marketplace connecting students, faculty and alumni within a verified college community. V1 is a polished, fully interactive React application that runs in **demo mode with zero configuration**, with a multi-tenant PostgreSQL schema and RLS policies ready for a Supabase or Neon backend.

## Team

| Name | Role |
|---|---|
| **Chavan Srikar** | Team Lead |
| **Arukala Karthik** | Contributor |
| **Muddam Jaswanth** | Contributor |

> **Demo honesty note:** V1 uses realistic local sample data. Budgets and prices are display-only, there are no payment transactions or real money movement, and "verified" statuses in demo mode are seeded sample states — not real institutional verification. No simulated transaction is presented as real.

---

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
```

`npm run build` type-checks and produces `dist/`; `npm run preview` serves the production build.

## Demo accounts

Password for every account: **`demo1234`**

| Role | Email | Landing |
|---|---|---|
| Student | `student@campus.dev` | Student dashboard |
| Faculty | `faculty@campus.dev` | Faculty dashboard + Quick Tasks |
| Alumni | `alumni@campus.dev` | Alumni dashboard |
| Campus Admin | `admin@campus.dev` | Scoped campus admin portal |
| State Admin | `state@campus.dev` | Telangana state dashboard + application review |
| Skills Admin | `dept@campus.dev` | ACE CSE-AIML department skills dashboard |
| Super Admin | `super@campus.dev` | Platform owner + campus management |

The login screen has one-click fill buttons for each account.

---

## What is implemented

**Public:** premium landing page, Explore Projects (search, category/skill/budget/status filters, sorting), Explore Freelancers, Explore Services, About, How It Works, login and registration.

**Marketplace:** project posting, full project detail with status tracker, apply with cover message/price/delivery, duplicate-application prevention, save/bookmark, similar projects, reports, service packages with fixed price/delivery/revisions.

**Faculty Quick Tasks:** signature 6-step wizard (template → requirements → skills → budget → files → publish) with six academic templates; tasks flow into the same marketplace with a distinct badge.

**Profiles:** student/faculty/alumni profiles with photo upload and preview, skills, bio, portfolio items, GitHub/LinkedIn, availability, privacy control, ratings and reviews.

**Workflows:** role-based dashboards, proposal review (shortlist/accept/reject), project lifecycle transitions, deliverable submission and approval, revision requests, project-scoped messaging, notifications with read states.

**Administration:** Super Admin (campus CRUD, branding/domain/settings, admin assignment, user management, verification queue, project/service moderation, categories, reports, analytics, platform settings) and Campus Admin (same operational tools strictly scoped to their own campus, no campus management). Every action writes an activity-log entry.

**Multi-campus:** all tenant entities carry `campus_id`; every query is campus-scoped; campus admin cannot read or modify another campus; 33-table relational schema with Row Level Security policies.

**Demand Intelligence:** zero-result searches become privacy-safe demand signals with deterministic skill clustering, Owner/State Admin dashboards, unclassified review and editable taxonomy (`/admin/demand`). No fabricated events are seeded.

**Guided demo:** first-time visitors see an 8-step visual tour with a clear "Skip — I know how to use it" action. A floating `?` button reopens it anytime, and `/demo-guide` is a permanent full walkthrough page linked from the header/footer and app topbar.

**Impact & pitch showcase:** `/impact` is a polished, printable one-page pitch asset — problem/solution, Upwork/Fiverr comparison, placement flywheel, rollout math, and a reusable pitch skeleton with copy/print actions. Linked in the header, footer and from the deck.

**Speaker script:** `/pitch-script` gives a line-by-line script for every deck slide (~2 minutes), with copy-all and print. In presentation mode, click **Speaker notes** to read the current slide's script while presenting.

**Pitch-deck overview:** `/overview` (alias `/pitch-deck`) presents a 16-slide, presentation-mode walkthrough of the problem, solution, personas, multi-tenant hierarchy, academic classification, product surface, security, demo traction, business model and roadmap, plus four Demand Intelligence slides covering the PRD (problem, capture, dashboards and governance). A Read the PRD link and full speaker notes are included. Linked from the header nav, admin topbar and footer.

**Responsive auth + PWA + demo hierarchy:** compact two-column registration with all fields restored, password eye toggles everywhere, installable PWA with a privacy-safe service worker and offline page, and four demo admin accounts (`*.demo`) with an idempotent Supabase Auth seeder. See `DEMO_ADMIN_SETUP.md`.

**V1.2 academic profiles & marketplace homepage:** cascading State → College → Course → Department → Skills selection driven by admin-managed data, contextual skill recommendations during registration and profile editing, separated academic identity and professional skills, role-scoped profile auditing with verify/suspend/escalate actions recorded in the audit log, and a new independent marketplace-first public homepage with no placeholder college branding (`/contact`, `/privacy`, `/terms` included).

**V1.1 four-level hierarchy:** Platform Owner → State Admin → Campus Admin → Department/Skills Admin, each with its own dashboard and permissions. Public campus applications with review/request-changes/approve history, secure expiring invitations (no passwords in links), dynamic courses and department structures, pre-filled department skill libraries with onboarding recommendations, append-only administrative audit log, evidence-based fraud/moderation investigations, public shareable state (`/states/:slug`) and campus (`/campus/:slug`) pages, and a public campus application form at `/campus/apply`.

---

## Architecture

```mermaid
flowchart TB
  U[Browser] --> R[React Router + route guards]
  R --> L[Public / App / Admin layouts]
  L --> P[Public · App · Admin pages]
  P --> D[Domain components + UI primitives]
  D --> S[AppContext: auth, actions, campus-scoped data, persistence]
  S --> M[(Demo store · localStorage)]
  S -. optional adapter .-> B[(Supabase / Neon Postgres + Auth + Storage)]
  B --> RLS[RLS: campus isolation + role checks]
```

- **Stack:** React 18, Vite 5, TypeScript 5, Tailwind CSS 3, React Router 6, Framer Motion, Lucide React.
- **State:** one `AppContext` exposing typed actions; all mutations are campus-scoped and persisted locally in demo mode.
- **Backend adapter:** `src/lib/supabase.ts` creates an anon client when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set. Live CRUD wiring is the next integration step; the RLS migrations are production-ready.
- **Full details:** `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `DESIGN_SYSTEM.md`.

## Repository layout

```
src/
  components/{ui,shared,layout}   Reusable UI, domain cards, layouts and nav
  context/AppContext.tsx          Auth, actions, scoped data, theme, persistence
  data/seed.ts                    Realistic sample campuses, users and marketplace data
  pages/{public,app,admin}        All 33+ application screens
  types/index.ts                  Central domain model
  lib/                            Utilities, constants, backend adapter
supabase/migrations/              Schema, RLS policies, seed SQL
```

## Documentation

| File | Purpose |
|---|---|
| `PROJECT_PLAN.md` | 12 development stages and gates |
| `REQUIREMENTS.md` | Personas, FR/NFRs, competitor analysis, roadmap |
| `ARCHITECTURE.md` | Layers, tenancy, auth, decisions, limits |
| `ROLE_ARCHITECTURE.md` | Actor sets, user/admin hierarchy, permission matrix, verification states |
| `PROJECT_PRD.md` / `ACE_Freelance_Hub_PRD.pdf` | Complete product requirements document (Markdown source + generated PDF) |
| `ADMIN_V1_1_AUDIT.md` | Pre-upgrade audit of existing features, schema and risks |
| `V1_1_IMPLEMENTATION_PLAN.md` | Agent assignments and additive delivery order |
| `ADMIN_PERMISSION_MATRIX.md` | Four-level authority matrix |
| `ADMIN_WORKFLOWS.md` | Invitation, application, academic and moderation workflows |
| `DATABASE_MIGRATIONS.md` | Migration 004 and Neon notes |
| `SECURITY_AUDIT.md` | Isolation, escalation, audit and invitation review |
| `TEST_REPORT.md` | Executed checks and QA matrix |
| `V1_2_REPORT.md` | V1.2 academic profiles, homepage upgrade and verification |
| `UI_PWA_DEMO_REPORT.md` | Responsive auth layouts, PWA support and demo admin setup |
| `DEMO_ADMIN_SETUP.md` | Four demo admin accounts, secure Supabase seeding and walkthrough |
| `SCALABILITY_ROADMAP.md` | Gap analysis vs Upwork/Fiverr/Contra and prioritised scaling plan |
| `DEMAND_INTELLIGENCE.md` | Unmet-demand tracking, classification, dashboards, privacy and RLS |
| `DEMAND_INTELLIGENCE_PRD.md` | Product requirements, user stories, FRs, NFRs and acceptance scenarios |
| `RENAME_REPORT.md` | Product rename to ACE Freelance Hub across code, docs, repo and deployment |
| `DATABASE_SCHEMA.md` | 33 tables, relationships, RLS, Neon adaptation |
| `DESIGN_SYSTEM.md` | Colours, type, components, accessibility |
| `TASK_TRACKER.md` | Specialist workstreams and status |
| `TESTING_REPORT.md` | Executed checks and manual QA matrix |
| `DEPLOYMENT.md` | GitHub, Vercel and backend setup |

## Environment

Demo mode needs no variables. To prepare a live deployment, copy `.env.example` to `.env.local`:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_DATA_MODE=demo        # switch to live after wiring the adapter
```

Never commit `.env.local`. Service-role keys and database URLs must remain server-side only.

## Deployment

`vercel.json` configures Vite, `npm run build`, `dist`, and an SPA rewrite for client-side routes. See `DEPLOYMENT.md` for CLI and dashboard steps, backend provisioning and the production checklist.

- GitHub: [github.com/chavansrikar/ace-freelance-hub](https://github.com/chavansrikar/ace-freelance-hub)
- Vercel (production, verified): [ace-freelance-hub-sandy.vercel.app](https://ace-freelance-hub-sandy.vercel.app)

## Known limitations

- Demo data is per-browser (`localStorage`); it is not shared across devices or users.
- No real authentication emails, password reset or file upload to storage in demo mode — those flows are handled by Supabase Auth/Storage when configured.
- No payments, escrow, earnings or invoices in V1.
- Analytics charts are illustrative sample trends, not live aggregates.
- The JS bundle is ~150 KB gzipped; route-level code splitting is a follow-up.
- Live CRUD adapter is scaffolded but not yet wired to every screen.

## Future roadmap

AI freelancer matching and task-description generation, skill verification, campus reputation scores, escrow and milestone payments, freelancer availability calendars, team projects, campus internships, event-based opportunities, multi-campus collaboration, custom campus themes and campus subscriptions. See `REQUIREMENTS.md` for the structured roadmap.
