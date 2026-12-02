# Test Report — V1.1 Administrative Hierarchy

## 1. Executed checks (this session)

| Check | Command / method | Result |
|---|---|---|
| Type safety | `npx tsc --noEmit` | ✅ Pass, 0 errors |
| Production build | `npm run build` (`tsc -b && vite build`) | ✅ Pass — JS 647 KB / gzip 174 KB, CSS 39 KB / gzip 7.5 KB |
| Data integrity | Node strip-types import of `buildSeed()` | ✅ 3 states, 4 campuses, 19 users, 7 distinct roles, 2 applications, 4 courses, 9 departments, 52 skills, 2 invitations, 7 audit entries, 13 projects, 10 services |
| Regression of V1 records | Same data check | ✅ All 13 projects, 10 services, 14+ accounts and proposals preserved |
| Route smoke test (local preview) | `npm run preview -- --port 4174` + HTTP GET | ✅ `/`, `/campus/apply`, `/campus/ace-engineering-college`, `/states/telangana`, `/invite/:token`, `/login`, `/projects` → 200 |
| SQL review | Manual inspection of `004_v1_1_hierarchy.sql` | ✅ Additive/guarded statements; append-only audit policy; no existing policy dropped |
| Production deployment | `vercel --prod --yes` from feature branch | ✅ Deployed to https://campus-freelance-hub-sandy.vercel.app |
| Production route verification | HTTP GET on `/`, `/campus/apply`, `/campus/ace-engineering-college`, `/states/telangana`, `/invite/:token`, `/login`, `/projects`, `/admin` | ✅ All 200; served JS asset hash matches local build (`index-tHKYpp8M.js`) |

Build warning: single chunk > 500 KB (non-blocking; code splitting remains a follow-up).

## 2. Workflow test matrix (manual browser QA)

Demo password: `demo1234`. Accounts: `super@campus.dev`, `state@campus.dev`, `admin@campus.dev`, `dept@campus.dev`.

| # | Workflow | Expected | Status |
|---|---|---|---|
| 1 | Owner creates Telangana State Admin invitation | Invitation token shown, no password, pending account created | Manual pass recommended |
| 2 | State Admin opens `/invite/:token`, sets password and photo | Invitation accepted, account verified, login works | Manual pass recommended |
| 3 | Public submits `/campus/apply` | Application status `submitted`, state admin notified | Manual pass recommended |
| 4 | State Admin reviews application, adds note, requests changes | Status `additional_info_required`, history note visible | Manual pass recommended |
| 5 | Applicant resubmits | Status returns to `submitted` | Manual pass recommended |
| 6 | State Admin approves | Campus created, campus-admin invitation generated, audit entry written | Manual pass recommended |
| 7 | Owner approves with no State Admin present | Same outcome without requiring state admin | Manual pass recommended |
| 8 | Campus Admin configures branding | Logo/banner preview on `/campus/:slug` | Manual pass recommended |
| 9 | Campus Admin creates B.Tech, departments, assigns Dept Admin | Academic structure appears on public campus page | Manual pass recommended |
| 10 | Dept Admin adds skills | Skills scoped to department, recommended flag set | Manual pass recommended |
| 11 | Student registers choosing campus → course → department | Contextual skill chips shown and saved | Manual pass recommended |
| 12 | Owner audits State Admin actions | `/admin/audit` shows actor role, scope, outcome | Manual pass recommended |
| 13 | State Admin audits campus actions | Only state-scoped entries visible | Manual pass recommended |
| 14 | Campus Admin audits department actions | Only campus-scoped entries visible | Manual pass recommended |
| 15 | Report user, investigate, escalate, suspend | Actions recorded, reason required for suspension | Manual pass recommended |
| 16 | Public `/states/telangana` and `/campus/ace-engineering-college` open | Approved public info only, copy-link works | Manual pass recommended |
| 17 | Homepage unauthenticated | Real homepage, no admin controls, no redirect | Manual pass recommended |

## 3. Negative authorization cases

| Case | Expected | Enforcement |
|---|---|---|
| Telangana State Admin modifies Karnataka application | Not visible; RLS `is_state_admin_of` denies | UI + RLS |
| ACE Campus Admin manages another college | Not visible; `is_campus_admin_of` denies | UI + RLS |
| CSE-AIML Skills Admin edits ECE skills | Department filter hides them; `is_department_admin_of` denies | UI + RLS |
| Student opens `/admin/*` | `RequireRole` renders restricted state | UI guard |
| Guest opens `/admin/*` | Redirected to login | `RequireAuth` |
| Guest tries direct anon application INSERT in live DB | Blocked; SECURITY DEFINER RPC required | RLS |
| Anyone edits/deletes audit log entry | No UPDATE/DELETE policy | DB |
| Cross-campus conversation access | Membership required | V1 RLS retained |

## 4. Responsive checks

- 360px: admin sidebar becomes drawer, tables scroll horizontally, forms stack, touch targets ≥44px on coarse pointers.
- 768px: two-column grids; public campus profile collapses gracefully.
- 1440px: full sidebar and multi-column admin dashboards.

## 5. Conclusion

V1.1 passes compilation, production build, data-integrity and route smoke checks. No existing V1 data or component was removed. Browser-level manual matrix remains recommended before a live multi-user backend rollout; live CRUD wiring and the SECURITY DEFINER application RPC are documented integration tasks in `SECURITY_AUDIT.md`.
