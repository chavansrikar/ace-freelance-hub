# V1.1 Implementation Plan — Administrative Hierarchy

Branch: `feature/admin-hierarchy-v1-1` · Base: verified V1 production build.

## Agent assignments

| Agent | Responsibility | Output |
|---|---|---|
| Technical Lead | Coordination, integration, compatibility gate | This plan, build verification, final review |
| Architecture Agent | Inspect existing schema and design additive migration | `ADMIN_V1_1_AUDIT.md`, `004_v1_1_hierarchy.sql` |
| Admin Backend Agent | Roles, actions, secure invitations, audit | `AppContext.tsx` V1.1 actions |
| State Admin Agent | State dashboard and campus application review | `V11.tsx` state components |
| Campus Admin Agent | Branding, courses, departments, assignments | `V11.tsx` CampusSetup |
| Skills Agent | Taxonomy, recommendations, analytics | `V11.tsx` SkillsManager, `StudentSkillPicker` |
| UI/UX Agent | Responsive, on-brand public and admin interfaces | `V11.tsx`, `V11.tsx (public)`, CSS touch targets |
| Security Agent | RLS, tenant isolation, append-only audit | `004_v1_1_hierarchy.sql`, `SECURITY_AUDIT.md` |
| QA Agent | Workflow and regression validation | `TEST_REPORT.md` |
| DevOps Agent | Branch, commits, Vercel deployment | README, DEPLOYMENT updates |

All agents shared one domain model (`src/types/index.ts`), one action layer (`AppContext`) and one component library (`src/components/ui`). No overlapping migrations were permitted.

## Delivery order

1. Audit existing product (complete).
2. Additive types, seed and safe localStorage migration (complete).
3. Administrative context actions and audit trail (complete).
4. Four role dashboards and scoped admin navigation (complete).
5. Campus application workflow and secure invitations (complete).
6. Course, department and skill management with onboarding recommendations (complete).
7. Moderation investigations and public state/campus pages (complete).
8. Responsive CSS and homepage campus links (complete).
9. Documentation, type check, production build, GitHub push, Vercel deploy (in progress at handoff).

## Compatibility rules followed

- No existing account, project, service, proposal, profile or database record removed.
- No existing component replaced; new screens are additive routes.
- Existing role strings retained; `state_admin` and `department_admin` added.
- Existing RLS policies untouched; V1.1 policies added with new names.
- Demo data preserved; new collections merged on load when absent.
