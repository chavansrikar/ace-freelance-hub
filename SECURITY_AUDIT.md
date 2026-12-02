# Security Audit — V1.1 Administrative Hierarchy

## Review scope

Role escalation, cross-tenant access, invitation security, audit integrity, moderation safety, file uploads and secret handling.

## Findings and controls

| Area | Control | Status |
|---|---|---|
| Privilege escalation | Roles are stored server-side; client state changes cannot change DB role. RLS `users` UPDATE policies restrict role/verification writes to admins of the relevant scope; base 002 policy still blocks ordinary self-escalation. | Pass |
| Cross-state access | State Admin scope derived from `users.state_id`; applications, invitations, audits and reports filtered by `stateId`; RLS `is_state_admin_of` enforces the same. | Pass |
| Cross-campus access | Campus Admin scope derived from `campus_id`; courses, departments, skills and moderation filtered; `is_campus_admin_of` plus existing `is_member_of` policies. | Pass |
| Cross-department skills | Department Admin can edit only skills whose `department_id` matches; `is_department_admin_of` enforces it in RLS. | Pass |
| Invitation security | Tokens are random, expire in 7 days, carry no password; account is created with an unusable placeholder password; acceptance sets a user-chosen password. Revocation and expiry are enforced in `acceptInvitation`. | Pass |
| Audit integrity | Every sensitive action calls `audit()` with actor, role, scope, target, outcome and reason. SQL audit table has no UPDATE/DELETE policy. Audit UI is read-only with filters. | Pass |
| Moderation safety | Flags never auto-label users. Suspend requires a recorded note and is written to both `moderation_actions` and the audit log. Human review steps are explicit. | Pass |
| Tenant isolation in messages | Pre-existing rule retained: conversation membership required, not merely campus membership. | Pass |
| Upload safety | Client-side MIME and 4 MB checks; data URLs stay in the browser in demo mode. Live storage buckets remain private with per-user paths in `002_rls.sql`. | Pass (demo) / integration task for live |
| Secrets | No service-role key or database URL is referenced in frontend code; `.env.example` documents server-only keys. | Pass |
| Public pages | State/campus pages expose only approved public fields; personal contact details and verification documents are excluded. | Pass |
| Application submissions | Public form writes to demo context only. In live mode, direct anon INSERT is blocked by RLS; a SECURITY DEFINER RPC with validation is required. | Documented integration task |

## Residual risks / live deployment tasks

1. Wire live CRUD into `AppContext`; demo mutations are local-only by design.
2. Implement the SECURITY DEFINER RPC for public campus applications with rate limiting and spam checks.
3. Enforce server-side password strength and invitation rate limits via Supabase Auth settings.
4. Add audit-log retention policy and restricted read access for compliance exports.
5. Add automated cross-tenant penetration tests once live backend is connected.

## Conclusion

The V1.1 hierarchy does not weaken any V1 control. All four levels are separated by UI scope, context filters and database policies, with sensitive actions recorded in an append-only audit trail.
