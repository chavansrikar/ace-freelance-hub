# Demo Admin Setup — Four-Level Hierarchy

**Development/staging only.** These are example accounts, not real administrators. Never seed them into production.

## Accounts

| Admin level | Demo email | Assigned scope |
|---|---|---|
| Platform Owner | `owner@campusfreelancehub.demo` | Entire platform |
| State Admin | `telangana.admin@campusfreelancehub.demo` | Telangana |
| Campus Admin | `ace.admin@campusfreelancehub.demo` | ACE Engineering College |
| Department Admin | `cseaiml.admin@campusfreelancehub.demo` | B.Tech CSE-AIML |

The internal role key for **Platform Owner** is `super_admin` — the existing highest-authority role is retained for backward compatibility. The UI label "Platform Owner" maps to that key. Other roles are `state_admin`, `campus_admin` and `department_admin`.

All four accounts are linked to the correct state, campus, course and department records in both the browser demo seed and the Supabase seed script.

## Two environments

### 1. Browser demo mode (zero setup)

The app starts in demo mode with realistic local data. The four accounts above are seeded automatically and appear on the login screen with one-click fill. Password for **all local demo accounts** is `demo1234`. This is a local-only sample value stored in your browser — it is never sent anywhere and is not a live credential.

Use **Settings → Reset demo data** to restore the original sample state and sign out.

### 2. Supabase / Neon staging (secure seeding)

Apply migrations `001` → `005` first. Then, in a **server-side** shell only:

```bash
export SUPABASE_URL="https://<project>.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="<service-role-key>"   # server only, never VITE_*
export DEMO_ENV=staging
export ALLOW_DEMO_SEED=true
npm run seed:demo-admins
```

The script:

- creates users through `supabase.auth.admin.createUser` — **passwords are hashed by Supabase Auth, never written to a table**;
- generates a unique temporary password per account with `node:crypto`;
- links each auth user to the existing `users` profile with `auth_user_id`, role, state, campus, course and department;
- is **idempotent** — rerunning skips accounts that already exist and leaves their credentials unchanged;
- prints the generated passwords **once** in the terminal output.

Store the printed credentials securely, sign in, and change each password immediately. New users also carry `user_metadata.require_password_change = true`; enforce this in your deployment's password-reset/invitation flow.

To remove the accounts:

```bash
npm run reset:demo-admins -- --confirm
```

This deletes only the four `@campusfreelancehub.demo` profiles and auth users. It refuses to run when `DEMO_ENV=production` or `VERCEL_ENV=production`.

## Security rules

- `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` must never be prefixed with `VITE_` or committed.
- No production password is present in source, docs or seed data.
- Invitation tokens are random and expire in 7 days; a used or revoked token cannot be accepted again.
- Administrator actions are written to the append-only audit log with actor, role, scope and reason. Passwords and tokens are never logged.
- RLS in `002_rls.sql`, `004_v1_1_hierarchy.sql` and `005_v1_2_profiles.sql` enforces state/campus/department isolation independently of the UI.

## End-to-end hierarchy walkthrough (demo mode)

1. Sign in as `owner@campusfreelancehub.demo` → **Platform overview**; create a Telangana State Admin invitation.
2. Open the generated secure `/invite/:token` link, set a password and profile photo, then sign in as that State Admin.
3. Review `app_riverbend` / `app_hillside` in **Campus applications**; request changes, then approve. Approval creates the campus and a Campus Admin invitation.
4. Sign in as `ace.admin@campusfreelancehub.demo` → **Campus setup**; confirm B.Tech and CSE–AIML, then generate a Department Admin invitation.
5. Sign in as `cseaiml.admin@campusfreelancehub.demo` → **Skills management**; add Python, Java, Machine Learning, SQL, React and Git.
6. Register a student selecting Telangana → ACE → B.Tech → CSE–AIML; the new skills appear as selectable recommendations.
7. Use **Audit log** at each level to confirm scoped visibility, and confirm students/faculty/alumni cannot reach `/admin`.
8. Owner fallback: from **Admin invitations**, choose a state with no State Admin and create a Campus Admin directly — no State Admin record is required.

## Limitations

- The browser demo stores data in `localStorage`; it is not shared between devices.
- Supabase Auth has no built-in "force password change on first login" flag; wire `require_password_change` metadata into your live auth UI when that phase is implemented.
- Live backend CRUD wiring for every screen remains a documented integration task; the seeder only provisions identities and role links.
