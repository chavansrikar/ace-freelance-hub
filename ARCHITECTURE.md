# Architecture — Campus Freelance Hub V1

## 1. Architectural style

A **modular monolith**: one React SPA, one shared domain model, one state container, and a relational multi-tenant database. No microservices in V1. The architecture is deliberately layered so a live backend can replace the demo data layer without touching screens.

```mermaid
flowchart TB
  U[Browser] --> R[React Router]
  R --> PL[PublicLayout / AppLayout / AdminLayout]
  PL --> P[Pages: Public · App · Admin]
  P --> C[Shared UI Components + Domain Components]
  C --> S[AppContext: auth, data, actions, persistence]
  S --> D[(Demo store: localStorage)]
  S -. optional live adapter .-> B[(Supabase / Neon Postgres + Storage + Auth)]
  B --> RLS[RLS: tenant + role policies]
```

## 2. Layers

| Layer | Location | Responsibility |
|---|---|---|
| Routing & guards | `src/App.tsx` | Public/app/admin route trees, `RequireAuth`, `RequireRole` |
| Layouts | `src/components/layout/` | Public nav/footer, role-aware app sidebar, admin sidebar, topbar, theme toggle |
| Pages | `src/pages/public`, `src/pages/app`, `src/pages/admin` | Feature screens and workflows |
| Domain components | `src/components/shared/` | ProjectCard, ServiceCard, FreelancerCard, StatCard, status tracker |
| UI primitives | `src/components/ui/` | Button, Input, Modal, Badge, Avatar, Tabs, EmptyState, etc. |
| Domain model | `src/types/index.ts` | All entities; every tenant entity has `campusId` |
| State & actions | `src/context/AppContext.tsx` | Auth, scoped actions, localStorage persistence, theme |
| Demo data | `src/data/seed.ts` | Realistic sample campuses, people, projects, services, messages |
| Backend adapter | `src/lib/supabase.ts` | Env-driven anon client; integration point for live mode |
| Database | `supabase/migrations/` | Schema, RLS, seed SQL for Supabase or Neon |

## 3. Multi-tenancy strategy

- **Tenant key:** `campusId` on users, projects, proposals, services, conversations, messages, notifications, reviews, deliverables, reports, categories and logs.
- **Tenant resolution:** `currentUser.campusId` drives all marketplace and dashboard queries. Super-admin scope is the full campus list; campus-admin scope is a single campus.
- **Defence in depth:** UI scoping is convenience only. `002_rls.sql` enforces `is_member_of(campus_id)` / `is_admin_of(campus_id)` on every tenant table, plus conversation-membership checks for messages.
- **No hardcoded campus names in feature code:** campus identity comes from the campus record. The seed file contains sample campuses as configuration only.
- **Branding:** campus name, logo colour, cover gradient and official domain are data, so a new campus gets its own identity without a code change.

## 4. Authentication & authorisation

- Demo mode: email + password matched against the seeded user directory; sessions persisted by user id in `localStorage`.
- Registration: role selection, campus selection, photo with client-side type/size validation, skill selection. Official domain + `autoApproveDomain` yields `verified`; otherwise `pending`.
- Verification gate: posting projects/services and submitting proposals require `verification === 'verified'`.
- Role guards: `/app/*` requires any authenticated user; `/admin/*` requires admin role; campus management requires super admin.
- Live mode: Supabase Auth handles email verification, password reset and sessions; RLS handles authorisation. Service-role keys are never referenced in frontend code.

## 5. State & data flow

All mutations flow through `AppContext` action methods (e.g. `addProject`, `updateProposal`, `sendMessage`, `updateUser`). These update a single `AppData` object which is persisted to `localStorage`. Components never mutate data directly. This gives predictable, testable state transitions and makes a future live adapter a drop-in replacement at the context boundary.

## 6. Key decisions

| Decision | Rationale |
|---|---|
| Demo mode is the default | Guarantees a fully usable product with zero credentials; no simulated payments or fake verification claims. |
| Single AppContext instead of many stores | Avoids cross-store inconsistency in a single-tenant-session UI; simple to reason about. |
| Tailwind + local primitives instead of copying a UI kit | Keeps the visual identity original while staying consistent and lightweight. |
| Framer Motion only for transitions | Visual polish without heavy animation overhead. |
| SQL migrations checked into repo | Deployment-ready schema and reviewable security policies. |
| No payment gateway in V1 | Explicitly out of scope; earnings UI shows "no transaction records" rather than fake numbers. |

## 7. Deployment topology

Vercel builds the Vite SPA and serves it as static assets with an SPA rewrite. Environment variables configure the optional backend. Database migrations run once against Supabase/Neon via SQL editor or CLI. See `DEPLOYMENT.md`.

## 8. Known architectural limits

- Demo data lives per browser; it is not shared between devices or users.
- Live backend CRUD adapters are scaffolded but not wired to every page; that is the first integration task after credentials are provisioned.
- Analytics charts are illustrative sample trends, not a live pipeline.
