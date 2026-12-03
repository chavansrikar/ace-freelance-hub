# Scalability & Product Roadmap — Towards an Upwork-Class Campus Marketplace

**Audience:** founders, product and engineering leads
**Status:** recommendations based on the delivered V1.2 + refinements
**Scope:** no code changes in this document — this is an assessment and prioritised plan

---

## 1. What we have today (verified)

| Layer | Current state | Scalability readiness |
|---|---|---|
| Product | Marketplace (projects, services, proposals, Quick Tasks), role dashboards, four-level admin hierarchy, audit log, invitations, PWA, pitch deck | Strong feature breadth for V1 |
| Frontend | React + Vite + TypeScript + Tailwind, reusable UI/domain components, centralized types, campus-scoped queries | Good modular foundation; one large JS chunk (~186 KB gzip) |
| Data | Demo store in `localStorage` with additive migrations; 33+ tables in SQL with `campus_id`, FKs, indexes and RLS (`001`–`005`) | Schema is tenant-ready; **runtime is not live yet** |
| Auth | Demo email/password + Supabase client adapter (`src/lib/supabase.ts`) | Extensible; email/OAuth, sessions and password reset not wired to screens |
| Storage | Client-side photo/file names, private bucket policies defined | Needs signed upload URLs and server validation |
| Realtime | None in UI; messages are local | Supabase Realtime is the natural next step |
| Search | In-memory client filtering | Fine for hundreds of records; will not scale to thousands |
| Payments | Explicitly out of scope; no transaction records | Biggest monetisation gap vs Upwork/Fiverr |

**Bottom line:** the product shape and data model are right. The next leap is replacing the demo data layer with live backend operations, then adding trust, matching and payments.

---

## 2. What is already stronger than a generic marketplace

1. **Four-level governance** (Owner → State → Campus → Department) — most marketplaces only have platform + support. This is a real moat for Institutional B2B2C distribution.
2. **Academic identity classification** (State → College → Course → Department → Skills) gives structured matching signals that Upwork/Fiverr do not have.
3. **Tenant isolation by design** — every tenant entity carries `campus_id` and RLS enforces scope.
4. **Auditability** — append-only admin logs and reason-required sensitive actions support enterprise procurement.
5. **Campus onboarding workflow** — institutions can apply, be reviewed and configured without developer work.

These should stay central to the pitch; do not dilute them by copying global marketplaces wholesale.

---

## 3. Gap analysis vs Upwork / Fiverr / Contra

| Capability | Upwork-like target | Our V1 | Priority |
|---|---|---|---|
| Live accounts, email verification, OAuth, sessions | Mandatory | Demo only | **P0** |
| Server-side CRUD with RLS on every operation | Mandatory | Schema ready, UI demo-only | **P0** |
| Full-text + faceted search, saved searches, alerts | Core discovery | Client-side filters | **P0/P1** |
| Real-time messaging, presence, attachments | Core collaboration | Local, no realtime | **P1** |
| Freelancer matching / recommendations | Differentiator | Manual browsing | **P1** |
| Skill verification, assessments, badges | Trust layer | Skills are self-selected | **P1** |
| Escrow, milestones, time tracking, payouts | monetisation | None | **P1/P2** |
| Two-sided reputation (response time, reliability, completion) | Trust | Basic rating/reviews | **P1** |
| Notifications: email, push, digest | Retention | In-app only | **P1** |
| Disputes, refunds, fraud scoring, moderation ops | Trust & safety | Reports + manual actions | **P2** |
| Analytics funnels, A/B tests, growth loops | Scale | Static counts | **P2** |
| Native apps / push / offline | Mobile scale | PWA | **P2** |
| Public API / partner integrations | Ecosystem | None | **P3** |

---

## 4. Prioritised roadmap

### Phase A — Live foundation (next 4–6 weeks) · P0

1. **Wire the live data adapter.** Replace `AppContext` demo mutations with Supabase/Neon queries behind the same action interface. Keep demo mode as a fallback flag so the product never becomes unusable.
2. **Supabase Auth screens.** Email verification, password reset, session refresh, optional Google/SSO. Map `auth.users.id` → `users.auth_user_id` (already in schema).
3. **Storage with signed URLs.** Avatar and attachment uploads to private buckets; server-side MIME/size validation; image transforms/CDN URLs.
4. **Cursor pagination + virtualised lists** on projects, services, proposals, users and messages.
5. **Route-level code splitting** for admin and marketplace bundles.

### Phase B — Marketplace efficiency (weeks 6–12) · P1

6. **Full-text search** (Postgres `tsvector` or OpenSearch) across projects, services, skills and profiles; facets for campus, course, budget, deadline, availability.
7. **Saved searches and alerts.** "New projects matching Python + B.Tech + Telangana" delivered in-app/email. High retention lever.
8. **Smart matching.** Rank freelancers using structured signals (department, course, skill overlap, past completion, rating, availability) before any AI. Show "Top 5 matches" and one-click invite.
9. **AI-assisted workflows (opt-in).** Generate project descriptions from Quick Task templates; draft proposals; summarise requirements. Keep human review and label AI output.
10. **Templates and bulk actions.** Reusable project/service templates, bulk shortlist/reject, bulk skill tagging, keyboard shortcuts for admins.
11. **Real-time messaging** with Supabase Realtime, presence, typing indicators, read receipts and file sharing.
12. **Multi-channel notifications.** Digest emails, push via PWA, per-user preferences, quiet hours.

### Phase C — Trust & money (weeks 12–24) · P1/P2

13. **Escrow and milestones.** Fund a project, release on approval, dispute window, platform fee configuration. Start with INR; no real money until compliance is ready.
14. **Time tracking and deliverables.** Timesheets, milestone checklists, versioned file submissions, client sign-off.
15. **Skill verification.** Department-admin endorsements, assessments, portfolio validation, verified badges — a direct extension of the existing Skills Admin role.
16. **Reputation 2.0.** Reliability score (response time, on-time delivery, revision rate), two-sided reviews, badges shown on profile cards.
17. **Trust & safety console.** Risk flags, duplicate detection, evidence capture, escalation SLA, moderation queue with reason codes.

### Phase D — Scale & ecosystem (6–12 months) · P2/P3

18. **Tenant branding at the edge.** Subdomain or path-based campus routing with per-tenant theme tokens served from config.
19. **Observability.** Structured logs, error tracking, performance monitoring, audit-log export, SLOs.
20. **Growth analytics.** Funnels (registration → verification → first proposal), cohort retention, A/B testing, admin adoption metrics.
21. **Internships, events and team projects** as new opportunity types reusing the same project primitive.
22. **Native wrapper (Capacitor) + push** only after PWA usage proves mobile demand.
23. **Public API / webhooks** for university ERP and employer systems.

---

## 5. Architecture upgrades that unlock the most scale

| Upgrade | Why | How to approach |
|---|---|---|
| Action-layer adapter | UI already calls typed actions; swap demo for live implementation without rewriting screens | Implement `LiveAppContext` implementing the existing `AppContextValue` |
| Postgres full-text + trigram search | Sub-100 ms discovery at 100k+ listings | Generated `search_vector` columns, GIN indexes, `pg_trgm` for skills |
| Materialised skill/course maps | Cascading dropdowns stay instant as data grows | Precomputed JSON per campus, cached at edge |
| Realtime channels | Messaging and notifications feel like Upwork | Supabase Realtime with membership-scoped channels |
| Background jobs | Emails, digests, matching recalculation, image processing | Edge functions + queue table or pg_cron |
| Row-level tenancy at query layer | Avoid accidental cross-campus reads | Enforce `campus_id` in repository helpers, not just RLS |
| Feature flags | Roll out payments/AI safely | Platform settings table already exists; add typed flags |
| CDN + image transforms | Profile photos/banners load fast globally | Supabase Storage transformations or Cloudinary-style CDN |

---

## 6. Efficiency features worth building early (high value, modest effort)

- **Saved filters and one-click apply** — reuse the same filter state across projects and services.
- **Proposal templates** — students answer common questions once, reuse across applications.
- **Duplicate-application guard already exists** — extend to bulk "already applied" indicators in cards.
- **Admin keyboard navigation and bulk moderation** — large time saver at four administrative levels.
- **Smart empty states** that suggest the next best action instead of just saying "nothing here".
- **In-app onboarding checklist** — already added to dashboards; connect it to real completion signals.
- **Quick Task templates v2** — allow faculty to save their own templates, not just platform defaults.
- **Notification batching** — one digest instead of 30 separate alerts.

---

## 7. Metrics to track (north star + supporting)

| Metric | Why |
|---|---|
| Verified members who complete a first project/proposal | Activation and trust |
| Proposal-to-hire rate | Marketplace liquidity |
| Median time-to-first-response | Client experience |
| Projects with ≥3 proposals | Supply health per campus |
| Campus admin monthly active rate | Tenant retention |
| Skill recommendation acceptance rate | Academic classification quality |
| Reported listings per 1,000 projects | Safety |
| 30-day returning freelancers | Retention |

---

## 8. Risks and guardrails

- **Do not add payments before compliance and escrow design.** Keep budgets display-only until then.
- **AI features must be labelled and reviewable.** Never auto-assign work or auto-verify identity.
- **Tenant isolation remains non-negotiable.** Every new feature must carry `campus_id` and an RLS policy.
- **Avoid feature sprawl.** Reuse the project/proposal/skill primitives for internships and events rather than new schemas.
- **Keep demo mode.** It is the safest onboarding and sales tool before credentials exist.

---

## 9. Recommended next 90 days

1. Live backend adapter + real auth + storage (Phase A).
2. Search, pagination, saved searches and matching shortlist (Phase B start).
3. Realtime messaging and notification preferences.
4. Skill verification badges as the first trust-layer release.
5. Payment/escrow discovery with compliance review — design only, no live transactions.

This sequence preserves the working product while converting it from a demonstrable V1 into a scalable marketplace foundation.
