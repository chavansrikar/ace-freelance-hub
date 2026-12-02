# Project Plan — Campus Freelance Hub V1

## Execution model

One technical lead integrating structured specialist workstreams: Product/BA, UI/UX and design system, frontend, backend/database, admin/platform, QA, security review, and DevOps. Work is sequenced so a working application exists after every stage.

## Stages

| # | Stage | Status | Deliverable |
|---|---|---|---|
| 1 | Product research & technical planning | Done | REQUIREMENTS.md, ARCHITECTURE.md, PROJECT_PLAN.md |
| 2 | Design system & frontend foundation | Done | DESIGN_SYSTEM.md, Tailwind tokens, UI primitives, layouts |
| 3 | Auth & multi-campus database architecture | Done | Login/register, verification states, 3 SQL migrations with RLS |
| 4 | Profiles & onboarding | Done | Profile, edit profile, photo upload, portfolio, social links, privacy |
| 5 | Project marketplace & proposals | Done | Explore/filter, post, details, apply, duplicate guard, review lifecycle |
| 6 | Freelancer services & discovery | Done | Service packages, browse, post, manage, freelancer cards/profiles |
| 7 | Faculty Quick Tasks | Done | 6-step wizard, 6 templates, quick-task project flag and feed |
| 8 | Dashboards & project management | Done | Student/faculty/alumni/admin dashboards, status controls, deliverables |
| 9 | Super Admin & Campus Admin portals | Done | 10 admin screens with real scoped operations and audit log |
| 10 | Messaging, notifications, reviews | Done | Conversations, messages, notifications, reviews/ratings |
| 11 | Testing, security & optimisation | Done | Production build verified, route smoke test, QA checklist, RLS review |
| 12 | GitHub & Vercel deployment | In progress | Repository, README, deployment config; live deploy attempted at handoff |

## Stage gates

- **Gate A (after 4):** Auth flows, role dashboards and profiles compile and navigate.
- **Gate B (after 7):** Marketplace, services and Quick Tasks create real state transitions.
- **Gate C (after 9):** Admin actions are scoped and audited; no decorative controls.
- **Gate D (after 11):** `npm run build` succeeds and all public routes return 200 in preview.
- **Gate E (12):** Remote repository created and Vercel production URL verified, or documented manual steps if authorisation is unavailable.

## Risk register

| Risk | Mitigation |
|---|---|
| Demo data mistaken for real transactions | Explicit demo labels, no payment figures, no fake verification claims |
| Cross-campus leakage | `campusId` on all entities, scoped queries, RLS policies, profile guard |
| Role escalation from frontend | Backend RLS `WITH CHECK` and admin-only elevation; demo context still gates UI |
| Deployment without credentials | Vercel/GitHub CLIs authenticated; fallback is a documented manual deployment |
| Large bundle | Code splitting noted as a follow-up; gzip ~150 KB is acceptable for V1 |
