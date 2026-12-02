# Administrative Permission Matrix — V1.1

Four levels. `✓` allowed within assigned scope, `✗` blocked in UI **and** database, `—` not applicable.

| Capability | L1 Owner | L2 State Admin | L3 Campus Admin | L4 Dept/Skills Admin |
|---|:---:|:---:|:---:|:---:|
| View all states / campuses | ✓ | own state | own campus | own department |
| Create / edit State Admin | ✓ | — | — | — |
| Activate / suspend admin accounts | ✓ | own state admins | own campus admins | — |
| Create Campus Admin directly (no State Admin required) | ✓ | ✓ | — | — |
| Create Department Admin | ✓ | ✓ | ✓ (own campus) | — |
| Generate secure invitations | ✓ | ✓ (own state) | ✓ (dept scope) | — |
| View / review campus applications | ✓ | ✓ (own state) | — | — |
| Approve / reject / request changes | ✓ | ✓ (own state) | — | — |
| Approve when no State Admin exists (fallback) | ✓ | — | — | — |
| Configure campus branding and domains | ✓ | ✓ (approved campuses) | ✓ | — |
| Create / edit / deactivate courses | ✓ | — | ✓ | — |
| Create / edit / deactivate departments | ✓ | — | ✓ | — |
| Assign department admins | ✓ | ✓ | ✓ | — |
| Create / edit / deactivate skills | ✓ | — | ✓ (campus-wide) | ✓ (own department only) |
| Map skills to courses/departments | ✓ | — | ✓ | ✓ (own department) |
| User verification | ✓ | ✓ (state) | ✓ (campus) | — |
| Suspend users | ✓ | ✓ (state) | ✓ (campus) | — |
| Moderate projects / services / reports | ✓ | ✓ (state) | ✓ (campus) | department-related only |
| Escalate moderation case | ✓ | ✓ | ✓ | — |
| Audit own level | ✓ | ✓ | ✓ | ✓ (department changes) |
| Audit lower levels | ✓ | ✓ (state + below) | ✓ (campus + below) | — |
| Platform settings / global categories | ✓ | ✗ | ✗ | ✗ |
| Cross-state / cross-campus data | ✓ | ✗ | ✗ | ✗ |

## Ordinary members

| Capability | Guest | Pending | Verified student / faculty / alumni |
|---|:---:|:---:|:---:|
| Public homepage, explore, state/campus pages | ✓ | ✓ | ✓ |
| Apply to campus marketplace workflows | ✓ (application form) | ✓ | ✓ |
| Post project / service / proposal | ✗ | ✗ | ✓ (role-specific) |
| Access `/admin/*` | ✗ | ✗ | ✗ |

## Enforcement points

- UI guards: `RequireAuth`, `RequireRole`, role-based sidebar in `AppLayout`/`AdminLayout`.
- Data scope: `useAdminScope()` in `V11.tsx`; all lists filtered by `stateId`, `campusId` or `departmentId`.
- Database: `is_state_admin_of`, `is_campus_admin_of`, `is_department_admin_of`, `is_member_of`, `is_super` in RLS policies.
- Audit log: append-only — no UPDATE/DELETE policy exists in `004_v1_1_hierarchy.sql`.
