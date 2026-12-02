# Database Schema — Campus Freelance Hub V1

PostgreSQL via Supabase or Neon. Migration order: `001_schema.sql` → `002_rls.sql` → `003_seed.sql` (optional).

## 1. Tenant model

```
campuses ──┬── campus_domains
           ├── campus_settings
           ├── users ──┬── user_profiles
           │           ├── user_verifications
           │           ├── campus_admins
           │           ├── user_skills ── skills
           │           ├── portfolios ── portfolio_items
           │           ├── proposals
           │           ├── services ── service_attachments
           │           ├── saved_projects
           │           ├── notifications
           │           └── reports
           ├── departments
           ├── project_categories / service_categories
           ├── projects ──┬── project_skills ── skills
           │              ├── project_attachments
           │              ├── proposals
           │              ├── project_invitations
           │              ├── conversations ── conversation_members
           │              │                 └── messages ── message_attachments
           │              ├── project_deliverables
           │              └── reviews
           └── admin_activity_logs
```

`platform_settings` and `skills` are global. Every other table carries `campus_id`.

## 2. Table reference

| Table | Purpose | Notable constraints |
|---|---|---|
| `campuses` | Tenant registry and branding | `slug` unique; status active/inactive |
| `campus_domains` | Official email domains | unique `(campus_id, domain)` |
| `campus_settings` | Per-campus rules | one row per campus; verification/posting flags |
| `platform_settings` | Global key/value config | `key` unique, JSON value |
| `users` | Identity, role, verification, profile basics | unique `(campus_id, email)`; role + status enums; `auth_user_id` links Supabase Auth |
| `user_profiles` | Bio, links, expertise, rating aggregates | one per user |
| `user_verifications` | Verification method and review trail | method/status enums; `reviewed_by` |
| `campus_admins` | Admin assignments and level | unique `(campus_id, user_id)` |
| `departments` | Campus departments | unique `(campus_id, name)` |
| `skills` / `user_skills` | Skill taxonomy and user mapping | composite PKs |
| `portfolios` / `portfolio_items` | Work samples | visibility controls |
| `project_categories` / `service_categories` | Marketplace taxonomy | nullable `campus_id` = global |
| `projects` | Work opportunities and Quick Tasks | budget ≥ 0; status enum; `is_quick_task`; selected proposal |
| `project_skills` / `project_attachments` | Project metadata | composite PK / cascade |
| `proposals` | Freelancer applications | **unique `(project_id, freelancer_id)` prevents duplicates** |
| `services` / `service_attachments` | Fixed-price service packages | price ≥ 0; status active/paused/removed |
| `project_invitations` | Direct invites | unique `(project_id, freelancer_id)` |
| `conversations` / `conversation_members` | Project or direct messaging | membership drives access |
| `messages` / `message_attachments` | Message bodies and files | indexed by conversation/time |
| `project_deliverables` | Submitted work and review state | submitted/revision_requested/approved |
| `reviews` | Ratings and comments | unique per project/reviewer/reviewee |
| `saved_projects` | Bookmarks | composite PK |
| `notifications` | In-app alerts | indexed by user/read/time |
| `reports` | Moderation queue | open/resolved/dismissed |
| `admin_activity_logs` | Immutable-style audit trail | campus + actor + timestamp |

All keys are `uuid` (via `gen_random_uuid()`), with `created_at`/`updated_at` timestamps where appropriate. Indexes target the hot paths: campus+status+published date, owner, proposal project/freelancer, notification user/read, service campus/status, activity campus/time.

## 3. Row Level Security

`002_rls.sql` enables RLS on all tables and defines helpers:

- `current_app_user_id()` → `auth.uid()`
- `is_member_of(campus_id)` → same-campus, non-suspended user or super admin
- `is_admin_of(campus_id)` → campus admin for that campus or super admin
- `is_super()` → super admin

Representative policies:

- Projects: members read; owner inserts; owner/admin updates or deletes.
- Proposals: visible to owner, freelancer or admin; insert only by verified member into an open project; **status changes only by project owner**.
- Messages: readable and writable only by conversation members — membership, not merely campus, is required.
- Users: members read same campus; self can edit safe fields; **role and verification escalation blocked by `WITH CHECK`** — elevate via admin functions only.
- Admin tables: writes restricted to admins of that campus; super admin only for campus management and platform settings.
- Storage: `avatars` and `attachments` buckets private; avatar objects namespaced by user id.

## 4. Neon adaptation

The schema is plain PostgreSQL and works on Neon. RLS policy functions in `002_rls.sql` use Supabase's `auth.uid()`. On Neon, replace that helper with:

```sql
CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('app.user_id', true), '')::uuid
$$;
```

and set `app.user_id` per request from your verified session (never from a client-controlled header). Storage policies are Supabase-specific and should be replaced with your object-store authorisation layer.

## 5. Data isolation checklist

- [x] Every tenant entity has `campus_id`
- [x] Foreign keys constrain tenants
- [x] Hot-path indexes include `campus_id`
- [x] RLS enabled on all tenant tables
- [x] Cross-campus profile access blocked in UI and SQL
- [x] Conversation access requires membership
- [x] Demo store scopes every list query by `campusId`
