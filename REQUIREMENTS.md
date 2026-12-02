# Campus Freelance Hub — Product Requirements Document (V1)

## 1. Document Control

| Field | Value |
| --- | --- |
| Product | Campus Freelance Hub (CFH) |
| Version | 1.0.0 |
| Status | Approved for V1 build |
| Last updated | 2026-12-02 |
| Owner | Product / Engineering |
| Stack | React 18, Vite 5, TypeScript 5, Tailwind CSS 3, React Router 6, Framer Motion |
| Data layer | Demo mode (localStorage seed) by default; Supabase/Neon schema + RLS migrations scaffolded |
| Delivery | Single-page app, multi-campus SaaS, deployed as static frontend |

**Change log**

| Version | Date | Change |
| --- | --- | --- |
| 1.0.0 | 2026-12-02 | Initial V1 requirements baseline |

---

## 2. Product Vision & Target Users

**Vision.** Become the default trusted marketplace where a campus community turns academic and creative to-dos into paid, on-campus opportunities — connecting students who need flexible work, faculty who need reliable help, and alumni who want to hire or mentor, all within a verified institutional boundary.

**Differentiator.** Unlike global gig platforms, CFH is *campus-scoped and identity-verified*: every actor is tied to a real institution via email domain and admin moderation, so trust is implicit and work stays local.

### Personas

| Persona | Goals | Pain addressed | Key capabilities in V1 |
| --- | --- | --- | --- |
| **Student (freelancer)** | Earn money flexibly, build a portfolio, gain experience | No safe on-campus way to find paid work | Profile + skills + portfolio, publish services, browse/apply to projects, save projects, manage proposals, deliver work |
| **Faculty (client)** | Delegate presentation, documentation and data tasks quickly | Repetitive academic tasks consume time | Role dashboard, Faculty Quick Tasks 6-step wizard, post projects, review/shortlist/accept/reject proposals |
| **Alumni (client/mentor)** | Hire current students, give back via mentoring | Hard to find vetted student talent | Profile with experience/portfolio, post projects and services, mentoring |
| **Campus Admin** | Keep the local marketplace healthy and compliant | Needs control without cross-campus reach | Verify/suspend users, moderate projects/services, manage categories and reports, view campus analytics, configure campus settings — scoped to own campus only |
| **Super Admin** | Operate the platform across all campuses | Needs global visibility and tenant control | All campus CRUD/config/status/admin assignment, cross-campus user management, verification queue, global moderation, platform settings and analytics |

---

## 3. Scope for V1

### In scope

- Premium public marketing site and fully browsable public marketplace (projects, freelancers, services).
- Registration with role selection (student / faculty / alumni), campus selection, photo upload preview, and domain-based verification note; demo login with quick-fill.
- Five roles and four verification states with verified-only gating for posting and applying.
- Role dashboards; student, faculty and alumni profiles with portfolio, skills, links and availability.
- Publish services; post projects; submit proposals with duplicate prevention; saved projects.
- Faculty signature **Faculty Quick Tasks** 6-step wizard with 6 templates.
- Project lifecycle tracker, deliverable submission/approval, revision flow.
- Project-scoped messaging, conversation list/thread, notifications with read states, reviews and ratings.
- Super Admin and Campus Admin consoles with strict campus scoping.
- Multi-tenant data model: every tenant entity carries `campus_id`; RLS migration files provided.
- "Demo mode" with realistic local sample data; five documented demo accounts.

### Explicitly out of scope for V1

- Real payments, escrow, wallets, payouts or invoices. Budgets/prices are display-only.
- AI matching, recommendations or AI task generation (see roadmap).
- Real file storage/CDN; attachments and photos record names/data URLs only in demo mode.
- Live email/SMS/push delivery; notifications are in-app only.
- Real-time chat transport; messaging is local state only.
- Production authentication, SSO/OAuth, password reset flows, real domain-email verification (note only).
- Public user-generated reviews of employers beyond project-completion ratings.
- Internships, events, campus billing/subscriptions and custom campus theming (roadmap).
- Backend enforced by default; Supabase/Neon remains scaffolded, not the default runtime.

---

## 4. Functional Requirements

### 4.1 Public Site & Discovery

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-01 | Premium landing page | Hero, value props, category/campus highlights, How-it-Works teaser and CTA to register/login render on `/`. |
| FR-02 | Explore Projects | Public `/projects` lists projects with search, category/skill/budget filters and sort (newest/budget/deadline); each card shows budget, deadline, skills, proposal count and status. |
| FR-03 | Explore Freelancers | `/freelancers` lists verified freelancers with skills, rating, availability and campus; keyword/skill filter works. |
| FR-04 | Explore Services | `/services` lists published services with price, delivery days, category, revisions and cover. |
| FR-05 | Project detail (public) | `/projects/:id` shows full description, deliverables, skills, attachments (names), lifecycle tracker, apply CTA and similar projects; report action available to signed-in users. |
| FR-06 | About & How It Works | Static `/about` and `/how-it-works` pages explain mission, trust model and step-by-step flow. |

### 4.2 Identity, Authentication & Verification

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-07 | Login | `/login` authenticates seeded/demo users; quick-fill buttons populate `student@`, `faculty@`, `alumni@`, `admin@`, `super@campus.dev`; bad credentials show an error. |
| FR-08 | Registration | `/register` captures name, email, password, role selection, campus, department, photo (preview via data URL) and creates a user with `verification = pending`. |
| FR-09 | Domain verification note | On register, if campus `emailDomain` matches and `autoApproveDomain` is on, account is auto-verified; otherwise a domain-based verification note is shown. |
| FR-10 | Roles & gating | Roles: student, faculty, alumni, campus_admin, super_admin. Only `verified` users may post projects/services and apply; unverified users are redirected/prompted. |
| FR-11 | Route guards | `RequireAuth` protects `/app/*` and `/admin/*`; `RequireRole` restricts admin area to admin roles and campus management to super_admin. |

### 4.3 Student Freelancer

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-12 | Profile management | Student profile supports bio, skills, portfolio items, GitHub, LinkedIn, availability and photo; `profileCompletion` updates as fields are filled. |
| FR-13 | Publish services | `/post-service` creates a service with title, description, category, skills, price, delivery days, revisions and cover color; `/my-services` lists/edits them. |
| FR-14 | Submit proposal | `/projects/:id/apply` captures cover message, price, delivery days, portfolio link and details; a user cannot submit twice to the same project. |
| FR-15 | Proposal management | `/my-proposals` lists submitted proposals with status (pending/shortlisted/accepted/rejected) and linked project. |
| FR-16 | Saved projects | `/saved` lists bookmarked projects; toggle-save from project cards/detail without duplicating entries. |

### 4.4 Faculty & Quick Tasks

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-17 | Faculty dashboard | Role-specific dashboard highlights posted projects, incoming proposals and quick actions. |
| FR-18 | Post projects | Faculty (and other verified posters per campus settings) can post full projects with title, description, category, skills, budget, payment type, deadline, deliverables and attachments. |
| FR-19 | Faculty Quick Tasks wizard | `/app/quick-tasks` implements 6 steps: template → describe → skills → budget/deadline → reference files → review/publish; progress indicator, back/continue validation (title ≥ 8 chars, description ≥ 30 chars, budget > 0, deadline required). |
| FR-20 | Six templates | Templates: PowerPoint, Lecture Notes, Question Bank, Lab Manual, Academic Poster, Data Visualization — each pre-fills suggested skills, budget, description and deliverables. |
| FR-21 | Proposal review | Project owner can shortlist, accept or reject proposals; accepting sets `selectedProposalId`, moves project to `in_progress`, and notifies the freelancer. |

### 4.5 Alumni

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-22 | Alumni profile | Experience entries (title/org/period) and portfolio items render on public and own profile. |
| FR-23 | Alumni hiring | Verified alumni can post projects and publish services using the same flows as other verified roles. |
| FR-24 | Mentoring signal | Profile/settings surface mentoring intent and availability so students can identify alumni mentors. |

### 4.6 Marketplace & Project Lifecycle

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-25 | Project listing | Projects show budget, deadline, skills, category, status, attachments and proposal count; filtering/sorting is consistent across public and app views. |
| FR-26 | Lifecycle tracker | Statuses: `open → proposal_received → in_progress → submitted → revision_requested / completed` (plus `cancelled`); detail page visualizes current stage. |
| FR-27 | Deliverable submission | Freelancer submits deliverable (title, note, file name) moving project to `submitted`. |
| FR-28 | Deliverable review | Owner approves (project → `completed`) or requests revision (project → `revision_requested`, deliverable status updated). |
| FR-29 | Reporting | Signed-in users can report a project, service or user with a reason; reports enter admin `open` queue. |
| FR-30 | Search/filter/sort | All browse surfaces share consistent keyword, category, skill, budget, availability and sort behavior. |
| FR-31 | Proposal count | Project cards/details reflect live proposal counts from local state. |
| FR-32 | Campus scoping of listings | Discovery results are filtered to the user's campus (or public/all where designed); no cross-campus data leakage in demo state. |

### 4.7 Messaging & Notifications

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-33 | Conversation list | `/messages` lists conversations with participants, last activity and project context. |
| FR-34 | Project thread | Thread view sends messages with body + optional attachment name (demo only) and marks read state per member. |
| FR-35 | Start conversation | User can start a new conversation with another member, optionally linked to a project; duplicates for the same pair/project are reused. |
| FR-36 | Notifications | `/notifications` lists in-app notifications with type (info/success/warning), read/unread state and optional deep link; "mark all read" works. |

### 4.8 Reviews & Reputation

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-37 | Reviews | On completion, a review with 1–5 rating and comment can be submitted for the counterparty. |
| FR-38 | Ratings display | Aggregate rating and review count appear on freelancer profiles, services and project detail. |

### 4.9 Admin & Governance

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-39 | Admin overview | `/admin` shows KPIs and recent activity for the admin's scope. |
| FR-40 | User management | Admin can change a user's role and verify/suspend/reject/restore accounts; suspended users cannot post/apply. |
| FR-41 | Verification queue | `/admin/verifications` lists pending users with approve/reject actions. |
| FR-42 | Project & service moderation | `/admin/projects` and `/admin/services` support review, publish/unpublish and removal. |
| FR-43 | Categories | `/admin/categories` allows adding/removing project and service categories. |
| FR-44 | Reports | `/admin/reports` supports resolve/dismiss of open reports. |
| FR-45 | Analytics | `/admin/analytics` shows campus-scoped (or platform-wide for super) metrics on projects, users, proposals and completion. |
| FR-46 | Campus management (super only) | `/admin/campuses` supports create/edit campus, slug, domain, status, settings (allowStudentPosting, requireVerification, autoApproveDomain) and admin assignment; hidden for campus_admin. |
| FR-47 | Platform settings | `/admin/settings` exposes platform-wide configuration and theme/demo reset for super admin; campus-local settings for campus admin. |

### 4.10 Multi-tenancy & Data

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-48 | Tenant-scoped entities | Every tenant entity (users, projects, proposals, services, conversations, messages, notifications, reviews, deliverables, categories, reports, activity logs) carries `campus_id`; queries filter by it. |
| FR-49 | RLS scaffolding | `supabase/migrations/002_rls.sql` defines `is_super`, `is_member_of`, `is_admin_of` helpers and per-table policies enforcing campus isolation and role-based access; schema + seed migrations present. |

### 4.11 Demo Mode & Platform

| ID | Requirement | Acceptance criteria |
| --- | --- | --- |
| FR-50 | Demo data | Seeded campuses, users, projects, services, proposals, conversations, messages, reviews and notifications load on first run; state persists to localStorage (`cfh_data_v1`). |
| FR-51 | Demo accounts | Five accounts with password `demo1234` are documented and quick-fillable (see §8 / constants). |
| FR-52 | Demo reset | Settings provides a reset-demo action restoring seed data and default theme. |

---

## 5. Non-Functional Requirements

| Category | Requirement |
| --- | --- |
| **Security** | Role/route guards on all protected areas; verified-only gating for write actions; RLS policies enforce tenant isolation even if client checks are bypassed. Demo passwords are local-only and must never be treated as production auth. No secrets committed; `.env.example` documents variables. |
| **Multi-tenancy** | All reads/writes scoped by `campus_id`; campus_admin strictly limited to own campus with no campus-management route; super admin cross-campus. Tenant membership and suspension checks gate access. |
| **Performance** | Static SPA with code-split-ready routes; client-side filtering/sorting over seeded data with no perceptible lag; Lighthouse performance target ≥ 90 on desktop; bundle kept lean (no heavy UI kit). |
| **Accessibility** | Semantic HTML, keyboard-operable controls, visible focus states, sufficient color contrast, alt text for icons, labels on form inputs; target WCAG 2.1 AA for core flows. |
| **Responsiveness** | Mobile-first Tailwind layouts with breakpoints for tablet and desktop; all browse, apply and admin flows usable at ≥ 360px width. |
| **Observability** | `ActivityLog` records admin/moderator actions (actor, action, detail, timestamp, campus); console-free error boundaries and clear empty/error states. Backend-ready for structured logging when Supabase is enabled. |
| **Maintainability** | Centralized domain types (`src/types`), constants (`src/lib/constants.ts`), single `AppContext` for state/actions, and modular page components; TypeScript strict build (`npm run build`) must pass. |
| **Compatibility** | Modern evergreen browsers; SPA fallback routing configured for static hosting (Vercel `vercel.json`). |

---

## 6. Competitor Analysis Summary

| Platform | What we borrow | How CFH differentiates |
| --- | --- | --- |
| **Upwork** | Proposal-based hiring, project lifecycle, escrow-style milestones concept, reviews/reputation, activity tracking | Campus-scoped, verified identities; no global bidding noise; human, local trust instead of open marketplace. |
| **Fiverr** | Packaged "services" with fixed price, delivery days and revisions; visual discovery cards | Services are offered by verified peers on the same campus; quick, template-driven academic task packages. |
| **Freelancer** | Broad category taxonomy, search/filter/sort, project posting and contest-style variety | Simplified, focused flows tailored to academic and campus work; admin moderation keeps quality high. |
| **Contra** | Portfolio-first profiles, clean modern visual design, direct collaboration | Institution-backed verification and a dedicated faculty quick-task flow unavailable on general platforms. |

**Net position:** CFH combines Upwork's process rigor, Fiverr's productized services, Freelancer's discovery breadth and Contra's design sensibility, wrapped in a trust boundary no global platform can offer: the campus itself.

---

## 7. Future Roadmap (post-V1)

| Phase | Initiative | Notes |
| --- | --- | --- |
| V1.1 | Real authentication & backend default | Switch from demo localStorage to Supabase/Neon auth + persistence; real email-domain verification. |
| V2 | AI skill matching | Recommend freelancers/projects from skills, history and availability. |
| V2 | AI task generation | Auto-expand Quick Task templates into detailed briefs and deliverable checklists. |
| V2 | Skill verification | Endorsements, coursework-linked badges and admin-validated skill credentials. |
| V2 | Escrow & milestones | Milestone-based payments, fund holding and payout workflows. |
| V3 | Internships & events | Internship postings, campus career fairs and hackathons. |
| V3 | Custom campus themes | Per-campus branding (logo colors, gradients) using existing campus config fields. |
| V3 | Campus subscriptions | Institution billing tiers and premium feature gating. |
| V3 | Real-time messaging & notifications | WebSocket transport, email/push delivery and attachment storage. |

---

## 8. Success Metrics for V1

**Demo accounts (all password `demo1234`):** `student@campus.dev`, `faculty@campus.dev`, `alumni@campus.dev`, `admin@campus.dev`, `super@campus.dev`.

| Metric | Target for V1 |
| --- | --- |
| Core flow completion | 100% of demo accounts can complete login → browse → post/apply → message → review without console errors. |
| Feature coverage | All FR IDs FR-01–FR-52 demonstrable in the running app. |
| Build health | `npm run build` and `npm run lint` pass with zero TypeScript errors. |
| Quick Task speed | Faculty Quick Task wizard completable in ≤ 6 steps with validation; ≤ 2 minutes in demo. |
| Tenant isolation | Zero cross-campus records visible to a campus_admin in seeded scenarios; RLS policies present for all listed tables. |
| UX quality | Responsive at 360px+; core flows keyboard-accessible; no dead CTAs or empty placeholder screens in demo data. |
| Productization | Public pages fully populated with realistic seed content; five demo personas represented. |
