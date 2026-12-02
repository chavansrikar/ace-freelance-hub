# Administrative Workflows — V1.1

## 1. Secure administrator onboarding

```mermaid
sequenceDiagram
  participant O as Owner / State Admin
  participant S as System
  participant A as New Administrator
  O->>S: Create invitation (name, official email, state/campus/dept, photo, permissions)
  S->>S: Create invitation token (expires in 7 days), pending account
  S-->>O: Show secure /invite/:token link (no password)
  O->>A: Share link out of band
  A->>S: Open link, upload photo, create own password
  S->>S: Mark invitation accepted, verify account, write audit entry
  A->>S: Sign in with email + chosen password
```

Passwords are never generated, displayed or placed in URLs. Revoked or expired invitations cannot be accepted.

## 2. Owner creates Campus Admin without a State Admin

Select **Level 3 — Campus Admin**, choose the state, then select or create an approved campus in the invitation form. The fallback generates the invitation directly. No State Admin record is required.

## 3. Campus application and approval

```mermaid
stateDiagram-v2
  [*] --> submitted: institution submits proposal
  submitted --> under_review: admin opens review
  submitted --> additional_info_required: request changes
  additional_info_required --> submitted: applicant updates & resubmits
  under_review --> approved: approve & generate invitation
  under_review --> rejected: reject with reason
  rejected --> submitted: new submission
```

Approval creates: the campus record, a pending `campus_admin` invitation with secure token, an audit entry, and an applicant notification. Owner can review all applications; State Admin only those in its assigned state. Where no State Admin exists, the Owner performs the review.

## 4. Academic structure

Campus Admin configures branding (logo, banner, name, website, domains, address) → adds courses (name, code, duration, degree type, level, description) → adds departments under courses (name, description, icon colour) → assigns Department/Skills Admins. Courses cannot be deleted while they have departments; departments cannot be deleted while they have skills.

## 5. Skill ecosystem

Department/Skills Admin creates or edits skills scoped to their department, marks them recommended, sets level/category and activates or deactivates them. Students registering with a campus → course → department see only recommended active skills for that academic structure, with search and custom additions available later in their profile.

## 6. Investigation and moderation

Report received → investigator records evidence and notes → optional escalation to higher level → resolve, dismiss or suspend account (with reason). Every step is stored in `moderation_actions` and mirrored to the append-only audit log. Flags are review signals, never automatic fraud verdicts.

## 7. Public profiles

`/states/:slug` shows the state, its approved public admin profile and campus directory. `/campus/:slug` shows branding, courses, departments and open marketplace opportunities, with a copy-link action. Only approved, active campuses are public; personal contact details and verification documents are never shown.
