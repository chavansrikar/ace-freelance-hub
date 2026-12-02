# Administration Upgrade V1.1 — Existing Project Audit

**Date:** 2026-12-02 · **Branch:** `feature/admin-hierarchy-v1-1` · **Repo:** `chavansrikar/campus-freelance-hub` · **Production:** `campus-freelance-hub-sandy.vercel.app`

Scope: inspect before changing. All statements below were verified against the working tree at commit `86e3b78`.

---

## 1. Existing features (verified, must be preserved)

| Area | Current implementation |
|---|---|
| Public site | `src/pages/public/Landing.tsx` — hero, categories, how-it-works, featured projects/services/talent, trust/CTA. This is already a real homepage; no redirect exists. |
| Discovery | `Explore.tsx` — project/freelancer/service search, category/skill/budget/status filters, sorting. |
| Auth | `Auth.tsx` — login with demo quick-fill, registration with role cards, campus select, photo preview, skill chips, verification notice. |
| Roles | `Role = student \| faculty \| alumni \| campus_admin \| super_admin` in `src/types/index.ts`. |
| Dashboard | `Dashboard.tsx` — distinct student/faculty/alumni/admin dashboards, verification banner, profile completion, recent messages/notifications. |
| Marketplace | `Projects.tsx`, `Services.tsx` — post/browse projects, proposals with duplicate guard, status tracker, deliverables, services CRUD. |
| Signature feature | `QuickTasks.tsx` — 6-step wizard, six academic templates. |
| Profiles | `Profile.tsx` — profile, edit, photo upload/remove, portfolio manager, public freelancer profile with campus guard. |
| Communication | `Communication.tsx` — conversations, messages with attachment names, notifications, settings/theme/reset. |
| Admin | `src/pages/admin/index.tsx` — 10 screens: overview, users, verifications, projects, services, categories, reports, analytics, campuses, settings. Scoped via `useScope()`. |
| Multi-tenancy | `campusId` on all tenant entities in `AppData`; all lists filtered; RLS migration `002_rls.sql`. |
| Deployment | `vercel.json` (Vite, `dist`, SPA rewrite), GitHub `main`, verified production URL. |

## 2. Existing database structure

- `supabase/migrations/001_schema.sql`: 33 tables — campuses, campus_domains, campus_settings, platform_settings, users, user_profiles, user_verifications, campus_admins, departments, skills, user_skills, portfolios, portfolio_items, project_categories, service_categories, projects, project_skills, project_attachments, proposals, services, service_attachments, project_invitations, conversations, conversation_members, messages, message_attachments, project_deliverables, reviews, saved_projects, notifications, reports, admin_activity_logs.
- `002_rls.sql`: helpers `current_app_user_id()`, `campus_of()`, `is_member_of()`, `is_admin_of()`, `is_super()`; RLS on all tables; role/verification escalation blocked.
- `003_seed.sql`: one active demo campus, global categories and skills.
- Demo runtime data lives in `src/data/seed.ts` and is persisted to `localStorage` by `AppContext`.

## 3. Current role definitions and gaps

| Role | Current rights | Gap for V1.1 |
|---|---|---|
| `super_admin` | All campuses, campus CRUD, admin assignment, users, moderation, platform settings | No state concept, no owner-facing invitation flow, no full audit trail, no fraud-case workflow |
| `campus_admin` | One campus: users, verifications, projects, services, categories, reports, analytics | No branding upload, no courses, no configurable departments, no department-admin assignment |
| `student` / `faculty` / `alumni` | Marketplace access when verified | No course/department on user, no contextual skill recommendations beyond a flat global list |
| — | — | **Missing:** `state_admin`, `department_admin` |

## 4. Missing administrative capabilities

1. Four-level hierarchy with state and department levels.
2. Public campus application / proposal workflow with statuses and applicant resubmission.
3. Secure admin invitations (token-based, no plain-text password in URL).
4. Dynamic, campus-specific courses and departments (currently only a flat `DEPARTMENTS` constant).
5. Department-scoped skill taxonomy with recommended libraries and usage analytics.
6. Dedicated immutable audit log with actor role/scope/outcome/reason.
7. Fraud/moderation case workflow with evidence, escalation and investigation history.
8. Public shareable state and campus profile pages.
9. Registration skill suggestions driven by campus → course → department.
10. Mobile touch-target and table-to-card improvements.

## 5. Required database migrations (new)

`004_v1_1.sql` (additive only, reversible):

- `states`, `state_settings`
- `campus_applications`, `campus_application_history`
- `courses`, `departments` (extend existing), `department_admins`
- `skills` extension columns + `department_skills`, `course_skills`
- `admin_invitations`, `admin_audit_logs`
- `moderation_actions` (extends existing `reports`)
- RLS additions: `is_state_admin_of(state)`, `is_department_admin_of(campus, department)`; no cross-state/cross-department writes.

## 6. Backward-compatibility risks

| Risk | Mitigation |
|---|---|
| Changing `Role` union breaks existing comparisons | Add values only; keep all existing role strings and nav branches intact |
| Adding fields to `User`/`Campus` | All new fields optional with defaults in seed and context |
| Existing localStorage data lacks new collections | `loadData()` must merge missing collections from fresh seed rather than replace |
| Existing `departments` constant vs new Department entity | Keep the constant for legacy selects; new entity is additional |
| RLS changes could lock out current admins | Add new policies; do not drop or rewrite existing ones |
| Navigation changes could hide existing admin tools | Extend nav arrays; never remove existing links |

## 7. Recommended implementation order

1. Additive type/seed/context foundation with safe localStorage migration.
2. New SQL migration + RLS (no destructive changes).
3. Role-aware admin layouts and dashboards for all four levels.
4. Campus application workflow + invitations.
5. Courses/departments/skills management and onboarding recommendations.
6. Audit + moderation surfaces.
7. Public state/campus pages and homepage links.
8. Responsive/CSS pass, docs, tests, build, branch push, Vercel deploy and verification.

**Conclusion:** nothing in the existing product needs to be removed. V1.1 is implemented as an additive layer on the current domain model and component system.
