# ACE Freelance Hub — Product Requirements Document

**Version:** 1.4 · **Status:** Delivered (demo mode) · **Date:** 2026-12-07

**Team**

| Name | Role |
|---|---|
| Chavan Srikar | Team Lead |
| Arukala Karthik | Contributor |
| Muddam Jaswanth | Contributor |

> ACE Freelance Hub is an independent, multi-campus freelancing marketplace. It connects students, faculty and alumni through verified academic identities so real work can be discovered, awarded and delivered inside a trusted college community.

---

## 1. Product vision

Every campus already contains talent, need and trust — but no dedicated marketplace that connects them. Global platforms such as Upwork and Fiverr solved open-market discovery; they did not solve institutional trust, academic task workflows or department-level skill discovery.

**Vision:** turn every college into its own trusted freelance economy, with a structure that makes the next campus a configuration exercise rather than a rebuild.

**One-line pitch:** We turn every college into its own trusted freelance economy.

---

## 2. Problem statement

- Students need paid work, portfolios and experience but rely on scattered groups and personal messages.
- Faculty repeat presentation, lecture-note, question-bank and documentation work themselves because no reliable local talent directory exists.
- Alumni want to hire and mentor students but cannot discover vetted, department-verified talent.
- Even when work is found, identity, academic claim, reliability and delivery history are unverified.
- When a search finds nobody, the platform historically learned nothing about the missing supply.

---

## 3. Target users

| Persona | Primary need | V1 capability |
|---|---|---|
| Student freelancer | Find work, showcase skills, build reputation | Profile, portfolio, services, proposals, projects, reviews |
| Faculty client | Delegate academic work quickly | Projects, Faculty Quick Tasks, proposal review, approvals |
| Alumni client / mentor | Hire and mentor current students | Profiles, projects, services, mentoring |
| Platform Owner | Operate the whole SaaS platform | Global dashboards, campuses, admins, taxonomy, audit, demand |
| State Admin | Govern one state and onboard campuses | Application review, invitations, state analytics and demand |
| Campus Admin | Run one campus | Branding, courses, departments, users, moderation |
| Department / Skills Admin | Maintain skill taxonomy | Skills, recommendations, usage analytics |
| Guest | Understand and explore the marketplace | Public homepage, discovery, state/campus pages |

---

## 4. Market positioning

| Dimension | ACE Freelance Hub | Global marketplaces |
|---|---|---|
| Trust boundary | Verified campus + academic identity | Open marketplace, variable identity |
| Who can hire | Faculty, alumni, verified students | Anyone with a payment method |
| Academic tasks | Dedicated Quick Task templates | Generic categories |
| Skill discovery | Course and department recommendations | Self-declared tags |
| Governance | Owner → State → Campus → Department | Platform support only |
| Payments in V1 | Display-only budgets | Escrow and payouts core |

Differentiation is institutional trust and academic structure, not feature copying.

---

## 5. Goals and success metrics

| Goal | Metric |
|---|---|
| Activation | Verified members completing a first project or proposal |
| Liquidity | Projects with at least three proposals |
| Responsiveness | Median time to first proposal |
| Trust | Verification approval rate and reported listings per 1,000 projects |
| Tenant health | Campus Admin monthly active rate |
| Skill quality | Acceptance rate of department skill recommendations |
| Demand insight | Unmet searches converted into skill/taxonomy actions |
| Retention | 30-day returning freelancers |

---

## 6. Scope

### In scope (delivered)

- Public marketplace: homepage, projects, freelancers, services, state and campus profiles, campus application, How It Works, About, contact/privacy/terms.
- Authentication and onboarding: registration with cascading academic identity, email/domain-based verification states, login with demo accounts, password visibility toggles.
- Profiles: personal, academic and professional sections, photo management, portfolio, skills, socials, privacy and completion score.
- Marketplace: projects, services, proposals with duplicate prevention, saved projects, Quick Tasks, lifecycle, deliverables, revisions, reviews and messaging.
- Four-level administration with scoped dashboards, campus onboarding, secure invitations, courses, departments, skills, audit and moderation.
- Demand Intelligence: zero-result search capture, classification, trends and scoped dashboards.
- PWA: manifest, icons, service worker, offline page, install prompt.
- Pitch assets: 16-slide deck, speaker scripts, Impact page, printable one-pager.
- Guided eight-step demo tour with skip, plus permanent guide page.
- Multi-tenant SQL schema with RLS, additive migrations and Supabase/Neon readiness.

### Out of scope

- Real payments, escrow, wallets and payouts.
- AI classification for demand or freelancer matching (deterministic taxonomy first).
- Native mobile apps (PWA first; Capacitor-ready).
- Live multi-user persistence without credentials (demo mode is the guaranteed path).
- Automated identity/KYC verification.

---

## 7. Functional requirements

### FR-01 Public experience

- FR-01.1 Premium homepage with independent brand identity, hero search, categories, featured talent, real public projects, How It Works, Quick Tasks, campus onboarding CTA and footer.
- FR-01.2 Public browse of projects, freelancers, services, state profiles and active campus profiles.
- FR-01.3 Campus registration form feeding the real application workflow.
- FR-01.4 Unauthenticated users can browse but cannot publish, apply, message or edit profiles.

### FR-02 Registration and academic identity

- FR-02.1 Personal fields: full name, photo, email, phone, role and short introduction.
- FR-02.2 Cascading State → College → Course → Department → Skills from admin-managed data.
- FR-02.3 Only approved, active campuses and active courses/departments are selectable.
- FR-02.4 Changing a parent resets dependent selections.
- FR-02.5 Registration does not prove verified college membership; status is explicit.

### FR-03 Profiles

- FR-03.1 Editable photo, bio, introduction, availability, socials and portfolio.
- FR-03.2 Academic identity and professional skills stored and displayed separately.
- FR-03.3 Changing academic identity resets verification to pending.
- FR-03.4 Profile completion percentage and privacy controls.

### FR-04 Marketplace

- FR-04.1 Projects with title, description, category, skills, budget, deadline, owner, attachments, status and proposal count.
- FR-04.2 Search, filters, sorting and detail views; one proposal per freelancer per project.
- FR-04.3 Services with price, delivery time, revisions, cover and portfolio.
- FR-04.4 Quick Task wizard with six academic templates.
- FR-04.5 Lifecycle: Open → Proposal → Selected → In progress → Submitted → Revision → Completed.
- FR-04.6 Project messaging, deliverables, approvals and reviews.

### FR-05 Administration

- FR-05.1 Four levels with strict scope: Platform Owner, State Admin, Campus Admin, Department/Skills Admin.
- FR-05.2 Campus applications: submit, review, request changes, resubmit, approve/reject with notes; approval creates campus and secure invitation.
- FR-05.3 State Admin can generate/resend campus login invitations for approved applications in their state.
- FR-05.4 Campus branding, courses, departments, skills and department-admin assignment.
- FR-05.5 User management, verification, moderation, fraud review and append-only audit.
- FR-05.6 Owner dashboard shows onboarding and credential events across all states.

### FR-06 Demand Intelligence

- FR-06.1 Record only successful zero-result searches; never keystrokes, autocomplete or failed requests.
- FR-06.2 Sanitize and redact queries; deduplicate per session and time window.
- FR-06.3 Deterministic classification into editable clusters with synonyms and unclassified review.
- FR-06.4 Owner global and State Admin scoped dashboards with trend analytics.
- FR-06.5 Detail views show aggregated phrases and counts, never requester identities.
- FR-06.6 RLS blocks cross-state reads and public analytics access.

### FR-07 PWA and guidance

- FR-07.1 Manifest, theme colours, icons, standalone display, offline fallback and install prompt.
- FR-07.2 Service worker caches only app shell and static assets; protected data is never cached.
- FR-07.3 First-visit visual tour with skip and permanent guide page.

---

## 8. User journeys

1. **Faculty posting a task:** sign in → dashboard → Quick Task template → requirements → skills → budget → publish → review proposals → accept → message → approve deliverable → review.
2. **Student finding work:** register with academic identity → suggested skills → dashboard → browse projects → submit proposal → accepted → deliver → review.
3. **Campus onboarding:** institution applies → State Admin reviews → requests changes → applicant resubmits → approval → secure invitation → Campus Admin sets branding, courses and departments → Skills Admin adds skills → students see recommendations.
4. **Unmet demand loop:** search returns zero → event recorded → classified → appears in Owner/State dashboards → Department Admin updates skill recommendations.

---

## 9. Architecture and data

- Modular React + Vite + TypeScript SPA with centralized types and reusable UI/domain components.
- AppContext action layer; demo store in localStorage; Supabase client adapter for live integration.
- Multi-tenant schema: every tenant entity carries `campus_id`; states, campuses, courses, departments and skills form the academic taxonomy.
- Migrations `001`–`006`: 40+ tables, indexes, foreign keys and role-aware RLS.
- Append-only `admin_audit_logs`; privacy-safe `search_demand_events`; no plaintext passwords in database tables.

---

## 10. Security, privacy and compliance

- Role and tenant authorization enforced by UI scope, action layer and database RLS.
- Invitations are random expiring tokens; passwords are user-chosen; no credentials in URLs or logs.
- No IP addresses, emails, phone numbers or personally identifiable data in demand analytics.
- Service-role keys remain server-side only; `.env*` ignored except the blank template.
- Student/Faculty/Alumni cannot reach `/admin`; State Admin cannot leave its state.
- Demo data explicitly labelled; no fake payments, verified claims or production statistics.

---

## 11. Non-functional requirements

| Requirement | Target |
|---|---|
| Responsive | Desktop, laptop, tablet, phone; no horizontal overflow; 44px touch targets |
| Accessibility | Focus rings, labelled controls, keyboard-operable dialogs, reduced motion |
| Performance | Fast client filtering; code splitting and pagination as scale follow-ups |
| Observability | Audit trail for sensitive actions; structured error states |
| Deployment | Vercel production with SPA rewrites; GitHub source of truth |
| Extensibility | Taxonomy and campus configuration as data, not code |

---

## 12. Release history

| Version | Summary |
|---|---|
| V1 | Marketplace, profiles, proposals, admin, multi-tenant schema |
| V1.1 | Four-level hierarchy, campus applications, invitations, courses, departments, skills audit |
| V1.2 | Academic classification, skill recommendations, independent public homepage |
| V1.3 | Responsive auth layouts, PWA, demo admin seeding, responsive/pitch refinements |
| V1.4 | Demand Intelligence, pitch deck PRD slides, rename to ACE Freelance Hub |

---

## 13. Roadmap

1. Live Supabase/Neon CRUD adapter and real authentication flows.
2. Full-text search, saved searches and alerts.
3. Smart matching and AI-assisted task/proposal drafts with human review.
4. Skill verification, assessments and reputation 2.0.
5. Escrow, milestones and time tracking after compliance design.
6. Campus/Department scoped demand views and supply-gap analysis.
7. Internships, events, custom themes, public API and native wrapper.

---

## 14. Risks

| Risk | Mitigation |
|---|---|
| Demo data mistaken for live activity | Explicit labels and no simulated transactions |
| Cross-tenant leakage | `campus_id` everywhere plus RLS and scoped actions |
| Role escalation | Backend policies; admin-only elevation |
| Misclassification of demand | Deterministic mapping, confidence, manual review |
| Scale of client-side state | Live adapter and pagination planned |
| Payment compliance | Deferred until escrow and legal review |

---

## 15. Acceptance and delivery

- TypeScript, production build and 75 browser checks pass.
- Production URL: https://ace-freelance-hub-sandy.vercel.app
- Repository: https://github.com/chavansrikar/ace-freelance-hub
- Detailed feature docs: `DEMAND_INTELLIGENCE_PRD.md`, `RENAME_REPORT.md`, `FINAL_TEST_REPORT.md`, `SCALABILITY_ROADMAP.md`.
- Migration `006` requires manual application to a live database; no production data was seeded.
