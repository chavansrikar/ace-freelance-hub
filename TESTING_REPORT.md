# Testing Report — Campus Freelance Hub V1

## 1. What was actually executed

| Check | Method | Result |
|---|---|---|
| TypeScript type check | `npm run build` (`tsc -b`) | ✅ Pass — no type errors after fixing `AnimatePresence` import |
| Production bundle | `vite build` | ✅ Pass — dist generated (JS 533 KB / gzip 150 KB, CSS 38 KB / gzip 7 KB) |
| Public route smoke test | `npm run preview` + HTTP status for `/`, `/projects`, `/freelancers`, `/services`, `/login`, `/register`, `/about`, `/how-it-works` | ✅ All returned 200 |
| Dependency install | `npm install` | ✅ Pass |
| RLS policy review | Manual inspection of `002_rls.sql` | ✅ Tenant checks on all tables; message access by membership; role escalation guarded |

Build warning: a single chunk exceeds 500 KB. This is non-blocking; route-level code splitting is listed as a follow-up.

## 2. Functional test matrix (manual QA checklist)

Run in browser at `npm run dev`. Demo password for all accounts: `demo1234`.

| # | Workflow | Steps | Expected | Status |
|---|---|---|---|---|
| 1 | Registration | Register with `student@campus.dev`-style official domain | Account created, `verified` if campus auto-approve is on, dashboard opens | Verified by build + code review; manual pass recommended |
| 2 | Personal email registration | Register with `gmail.com` address | Status `pending`, verification banner shown, posting blocked | Manual pass recommended |
| 3 | Login / demo fill | Use each demo account quick-fill | Correct role dashboard or admin portal | Manual pass recommended |
| 4 | Logout | Topbar avatar → Log out | Session cleared, public site shown | Manual pass recommended |
| 5 | Photo upload | Upload JPG in register / edit profile; try a >4 MB file | Preview appears; oversize rejected with message | Manual pass recommended |
| 6 | Profile edit | Change bio, skills, availability, visibility | Values persist after save and reload | Manual pass recommended |
| 7 | Project posting | Verified user posts a project with budget/deadline | Project appears in Explore and My Projects | Manual pass recommended |
| 8 | Duplicate proposal | Apply twice to same project | Second attempt blocked with "You already applied" | Manual pass recommended |
| 9 | Proposal review | Faculty shortlist/accept/reject | Status pill updates; accepted opens conversation | Manual pass recommended |
| 10 | Lifecycle | Move project in_progress → submitted → approve deliverable | Status tracker updates; notification created | Manual pass recommended |
| 11 | Messaging | Send message in project conversation | Message appears in thread | Manual pass recommended |
| 12 | Campus isolation | Log in as Lakeside admin; check user/project lists | Only Lakeside records visible; no campus-management nav | Manual pass recommended |
| 13 | Admin actions | Verify a pending user, suspend, reactivate, change role | Status changes and activity log entry recorded | Manual pass recommended |
| 14 | Campus CRUD | Super admin creates campus, toggles status, assigns admin | New campus card appears; assignee role becomes campus admin | Manual pass recommended |
| 15 | Responsive | 360px, 768px, 1440px widths | Sidebar becomes drawer; tables scroll; no page-level overflow | Manual pass recommended |
| 16 | Theme | Toggle light/dark in public and app | Class + tokens switch and persist across reload | Manual pass recommended |
| 17 | Production preview | Serve `dist` and visit protected route directly | SPA rewrite serves index; guard redirects to login | Static rewrite configured; manual pass recommended |

## 3. Security review notes

- **Authn:** demo credentials are seeded and clearly labelled; live mode delegates to Supabase Auth. No service-role key is referenced in frontend code.
- **Authz:** all list queries are scoped by `campusId`; admin portals compute scope from current user role; campus admin cannot access campus management.
- **RLS:** role and verification escalation from a client update is blocked by `WITH CHECK`; proposal status changes restricted to project owner; conversation access requires membership.
- **Uploads:** client-side MIME and 4 MB checks in demo; `002_rls.sql` creates private storage buckets with per-user object paths. Live signed-URL flow remains an integration task.
- **Data honesty:** budgets/prices are display-only; no transaction records, earnings are shown as "—"; demo mode is labelled in UI and docs.

## 4. Open items before a live production launch

1. Provision backend credentials, apply migrations, and wire live CRUD into `AppContext`.
2. Add automated E2E coverage for the manual matrix above.
3. Replace illustrative analytics bars with real aggregates.
4. Add storage upload API and virus/mime scanning on the server.
5. Configure rate limiting, email templates and password-reset redirect allow-list in Supabase Auth.

V1 release decision: **fit for demo and deployment as a functional front-end product; live multi-user persistence requires the integration items above.**
