# Role & Actor Architecture — Campus Freelance Hub V1

This document maps **who the actors are**, which **sets** they belong to, what **scope** they can see, and what they can do. It complements `ARCHITECTURE.md` (system layers) and `DATABASE_SCHEMA.md` (RLS enforcement).

---

## 1. Actor sets

```mermaid
flowchart TB
  subgraph PLATFORM["PLATFORM SET — all campuses"]
    SA["Super Admin<br/>role = super_admin<br/>scope = ALL campuses"]
    PS["Platform settings<br/>Campus registry<br/>Global categories & skills"]
    SA --> PS
  end

  subgraph CA["CAMPUS A SET — tenant northbridge"]
    CA_ADMIN["Campus Admin<br/>role = campus_admin<br/>scope = Campus A only"]
    ST["Students<br/>role = student"]
    FA["Faculty<br/>role = faculty"]
    AL["Alumni<br/>role = alumni"]
    RES_A["Projects · Services · Proposals<br/>Conversations · Reviews · Reports<br/>campus_id = Campus A"]
    CA_ADMIN --> RES_A
    ST --> RES_A
    FA --> RES_A
    AL --> RES_A
  end

  subgraph CB["CAMPUS B SET — tenant lakeside"]
    CB_ADMIN["Campus Admin<br/>scope = Campus B only"]
    RES_B["Campus B resources<br/>campus_id = Campus B"]
    CB_ADMIN --> RES_B
  end

  subgraph CC["CAMPUS C SET — tenant westfield (inactive)"]
    CC_ADMIN["Campus Admin<br/>scope = Campus C only"]
    RES_C["Campus C resources<br/>campus_id = Campus C"]
    CC_ADMIN --> RES_C
  end

  G["GUEST — not in any campus set<br/>public pages only"]
  G -. "register / login" .-> ST
  G -. "register / login" .-> FA
  G -. "register / login" .-> AL

  SA ==>|"creates, configures,<br/>assigns admins"| CA_ADMIN
  SA ==> CB_ADMIN
  SA ==> CC_ADMIN
  SA -.->|"reads all"| RES_A
  SA -.->|"reads all"| RES_B
  SA -.->|"reads all"| RES_C

  CA_ADMIN -.-x|"BLOCKED by RLS"| RES_B
  CB_ADMIN -.-x|"BLOCKED by RLS"| RES_A
```

**Set notation**

```
Platform        = { SuperAdmin, CampusA, CampusB, CampusC, PlatformSettings }
CampusX         = { UsersX, ProjectsX, ServicesX, ProposalsX, ConversationsX,
                    ReviewsX, ReportsX, NotificationsX, CategoriesX }
UsersX          = StudentsX ∪ FacultyX ∪ AlumniX ∪ CampusAdminsX
VerifiedX       = { u ∈ UsersX | u.verification = verified }   ← marketplace actors
Guests          = unauthenticated visitors (∉ any CampusX)
```

Key rule: **a Campus Admin is a member of exactly one `CampusX` set. A Super Admin is in the platform set, not inside any tenant data set, but may read across all of them.**

---

## 2. Verification state set (membership gate)

```mermaid
stateDiagram-v2
  [*] --> pending: register with personal email
  [*] --> verified: official domain + autoApproveDomain
  pending --> verified: campus admin approves
  pending --> rejected: campus admin rejects
  rejected --> pending: user updates details
  verified --> suspended: admin suspends
  suspended --> verified: admin reactivates
  verified --> completed: deliverable approved
```

Only `verified` members may **post projects, publish services or submit proposals**. Guests and `pending` members can browse but see gated actions.

---

## 3. Permission matrix

| Action | Guest | Pending member | Student ✅ | Faculty ✅ | Alumni ✅ | Campus Admin | Super Admin |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Browse public landing/marketplace | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| View own + campus profiles | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| View other-campus profiles | — | — | ✗ | ✗ | ✗ | ✗ | ✓ |
| Post a project | — | ✗ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Post a Quick Task** | — | ✗ | — | ✓ | — | — | — |
| Publish a service | — | ✗ | ✓ | — | ✓ | ✓ | ✓ |
| Browse projects / services / talent | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Submit a proposal | — | ✗ | ✓ | — | ✓ | — | — |
| Review / accept proposals | — | ✗ | — | ✓ (own) | ✓ (own) | ✓ (moderate) | ✓ |
| Send project messages | — | ✗ | ✓ | ✓ | ✓ | ✓ (audit) | ✓ (audit) |
| Submit / approve deliverables | — | ✗ | submit | approve | both | ✓ (moderate) | ✓ |
| Save projects, notifications, reviews | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Verify / suspend users in own campus | — | — | ✗ | ✗ | ✗ | ✓ | ✓ |
| Moderate projects/services in own campus | — | — | ✗ | ✗ | ✗ | ✓ | ✓ |
| Manage categories, reports, analytics (own) | — | — | ✗ | ✗ | ✗ | ✓ | ✓ |
| **Manage campuses / assign admins** | — | — | ✗ | ✗ | ✗ | **✗** | ✓ |
| **Platform settings / cross-campus view** | — | — | ✗ | ✗ | ✗ | **✗** | ✓ |

`✅` = verified states; `✗` = blocked by UI guard **and** RLS; `—` = not applicable to that persona.

---

## 4. Navigation sets by role

```mermaid
flowchart LR
  A[Authenticated user] --> B{role}
  B -->|student| S["/app/dashboard<br/>Find work · My proposals<br/>My services · Saved"]
  B -->|faculty| F["/app/dashboard<br/>Quick Tasks · My projects<br/>Find talent · Messages"]
  B -->|alumni| L["/app/dashboard<br/>Projects · Services<br/>Proposals · Community"]
  B -->|campus_admin| C["/admin<br/>Users · Verifications · Projects<br/>Services · Categories · Reports<br/>Analytics · Settings"]
  B -->|super_admin| P["/admin<br/>all campus-admin tools<br/>+ Campuses + Platform settings"]
```

---

## 5. How the sets are enforced

| Layer | Mechanism |
|---|---|
| UI | `RequireAuth`, `RequireRole` in `App.tsx`; `navForRole()` in layouts; `useScope()` in admin pages |
| Data | Every list filtered by `campusId`; campus admins get `[currentUser.campusId]`, super admins get all campus ids |
| Database | `is_member_of(campus_id)`, `is_admin_of(campus_id)`, `is_super()` in `002_rls.sql` |
| Messaging | Access requires `conversation_members` membership, not just campus membership |
| Escalation | `users` UPDATE policy blocks role/verification changes by ordinary members; only admin paths can elevate |

**Result:** a Campus Admin at Campus A cannot read, modify or even list Campus B's users, projects, services or messages — the boundary exists in four independent layers.
