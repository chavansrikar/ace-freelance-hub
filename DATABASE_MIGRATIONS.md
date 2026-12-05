# Database Migrations — V1.1

## Order

1. `supabase/migrations/001_schema.sql` — base 33-table schema
2. `supabase/migrations/002_rls.sql` — base tenant/role RLS
3. `supabase/migrations/003_seed.sql` — optional base seed
4. `supabase/migrations/004_v1_1_hierarchy.sql` — V1.1 additive upgrade
5. `supabase/migrations/005_v1_2_profiles.sql` — V1.2 academic classification and profile auditing
6. `supabase/migrations/006_demand_intelligence.sql` — unmet demand events and taxonomy

## What 004 adds

**Altered existing tables:** `users` (+state_id, course_id, department_id), `campuses` (+state_id, logo_url, banner_url, institution_type, address), `skills` (+description, category, department_id, course_id, level, active, recommended, created_by), `departments` (+course_id with FK, description, image_color, active), `user_skills` (+course_id, department_id).

**New tables:** `states`, `state_settings`, `campus_applications`, `campus_application_notes`, `courses`, `department_admins`, `department_skills`, `course_skills`, `admin_invitations`, `admin_audit_logs`, `moderation_actions`.

**New helpers:** `is_state_admin_of(state)`, `is_campus_admin_of(campus)`, `is_department_admin_of(campus, department)`.

**Safety:** every statement is guarded (`IF NOT EXISTS`, `DROP POLICY IF EXISTS`). Existing RLS policies and records are untouched. `admin_audit_logs` has INSERT and SELECT policies only — no UPDATE/DELETE policy, making it append-only for all roles.

## What 005 adds

- `users.intro` — short professional introduction shown on profile cards.
- Indexes on `(state_id, campus_id, course_id, department_id)`, `(role, verification_status)` and `user_skills(skill_id)` for cascading dropdowns and scoped profile auditing.
- Foreign keys from `users` to `states`, `courses` and `departments` (guarded).
- RLS policies allowing State Admins to inspect profiles across their state and Department/Skills Admins to inspect profiles in their department.
- Explicit confirmation that registration alone never grants `verified` status — only administrators can verify.

## What 006 adds

- `search_demand_events`: zero-result search events with normalized query, cluster/role, scope, privacy-safe requester reference and review metadata; indexed by time, scope, type and role.
- `demand_clusters`: admin-managed skill clusters with keywords, roles, colour and active flag.
- RLS: public INSERT only for genuine zero-result searches, no public SELECT; Owner reads all, State Admin reads only their state; cluster writes are Owner-only.

## Neon note

The schema is standard PostgreSQL. In `002_rls.sql` and `004_v1_1_hierarchy.sql`, replace `auth.uid()` with a session setting lookup:

```sql
CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('app.user_id', true), '')::uuid
$$;
```

Set `app.user_id` per request from your verified session, never from a client-controlled header. Supabase-specific storage policies in `002_rls.sql` must be replaced by your object-store authorisation.

## Reversibility

To roll back V1.1 on a non-production database, drop the new policies and tables in reverse order and drop the added columns. Do not run rollback on production with live administrative data. In the demo runtime, **Settings → Reset demo data** restores the original V1.1 seed without touching any deployed backend.
