# Product Requirements Document — Demand Intelligence / Unmet Demand Analytics

| Field | Value |
|---|---|
| Product | Campus Freelance Hub |
| Feature | Demand Intelligence (V1.4) |
| Version | 1.0 |
| Status | Implemented in demo mode; live backend integration pending |
| Owner | Product / Engineering |
| Last updated | 2026-12-05 |
| Related docs | `DEMAND_INTELLIGENCE.md`, `DATABASE_MIGRATIONS.md`, `SCALABILITY_ROADMAP.md` |

---

## 1. Problem statement

Members search for freelancers, skills, services and projects. When a search returns nothing, the platform currently learns nothing. Those zero-result searches are valuable product signals:

- They reveal which skills the community needs but cannot find locally.
- They show which academic departments should update their skill recommendations.
- They tell administrators where to focus recruitment and onboarding.
- They indicate emerging market trends within and across campuses.

Today that demand is discarded. The marketplace only serves supply that already exists; it cannot understand the supply it is missing.

## 2. Vision and goals

**Vision:** every valid unmet search becomes an actionable, privacy-safe signal that improves the campus talent ecosystem.

| Goal | Measure |
|---|---|
| Capture real unmet demand | Zero-result searches recorded accurately, never fabricated |
| Understand skill gaps | Roles and clusters ranked by actual search signals |
| Empower administrators | Owner and State Admin dashboards with scoped, time-based analytics |
| Improve supply | Departments update skills; recruitment targets real gaps |
| Protect users | No personally identifiable searcher data exposed |

## 3. Users and personas

| Persona | Need | Access |
|---|---|---|
| Faculty / client searching for talent | Honest empty result plus useful next steps; their need should inform the platform | Public search |
| Student / alumni freelancer | Understand which skills are sought after | Indirectly via department recommendations |
| Platform Owner | Global demand, trends, unclassified review, taxonomy control | Full platform scope |
| State Admin | State-only demand, campus breakdown, review suggestions | Assigned state only |
| Campus Admin | Future campus-scoped insights | Architecture ready; no current route |
| Department / Skills Admin | Future department skill-demand insights | Architecture ready; no current route |

## 4. Scope

### In scope (V1.4)
- Tracking of successfully executed zero-result freelancer, skill, service and project searches.
- Sanitization, normalization, deterministic classification and clusters.
- Session/time-window deduplication.
- Owner and State Admin Demand Intelligence dashboards.
- Role/cluster detail views with aggregated, sanitized phrases.
- Unclassified demand review and taxonomy management.
- RLS policies and migration.
- Responsive UI consistent with the existing design system.
- Browser test coverage.

### Explicitly out of scope
- AI/ML classification models — deterministic taxonomy first.
- Forcing users to register before searching.
- Counting searches as customers, leads, projects or bookings.
- Real payments, escrow or monetisation of demand data.
- Campus/Department demand dashboards in this release (architecture ready only).
- Export of requester-level data.
- Seeding fake or illustrative production demand events.

## 5. User stories

| ID | Story | Acceptance criteria |
|---|---|---|
| US-01 | As a faculty member, when I search "AI/ML Engineer" and find nobody, I see an honest empty state | Message: "No matching freelancers found yet"; suggestions and post-project CTA shown; no fabricated profiles |
| US-02 | As the platform, I record the zero-result search as a demand signal | Event contains sanitized query, normalized role, cluster, search type, result count 0, timestamp, scope and requester reference |
| US-03 | As the platform, I do not record a search that found results | "Python Developer" with 3 matches creates no event |
| US-04 | As the platform, I dedupe repeated searches | Same query + scope within 60 seconds creates one event; total attempts and distinct requesters remain distinguishable |
| US-05 | As a Platform Owner, I see global unmet demand | Summary cards, charts, state breakdown and roles table reflect only real events |
| US-06 | As a Telangana State Admin, I see only Telangana demand | Events from other states are absent in UI and blocked by RLS |
| US-07 | As an administrator reviewing "LangChain Developer", I can classify it | It is mapped to AI / Machine Learning or placed in Unclassified; an authorized admin can map it; action is audited |
| US-08 | As an administrator, I can inspect a role without seeing who searched | Detail view shows phrases, counts and distributions; no names, emails, phones or profile IDs |
| US-09 | As a mobile user, the empty state and dashboards remain usable | No horizontal overflow; touch targets ≥44px |

## 6. Functional requirements

### FR-01 Search integration
- FR-01.1 Add explicit Search submit to freelancer, service and project discovery.
- FR-01.2 Record only after the search executes and `resultCount === 0`.
- FR-01.3 Keep freelancer, service, project and skill search types separately identifiable.
- FR-01.4 Never record autocomplete, keystrokes, empty queries or failed requests.

### FR-02 Event capture
- FR-02.1 Store original query (sanitized, ≤120 chars), normalized query, classified role, cluster, matched skill, result count, filters, state/campus/department scope, requester reference, classification status/confidence and timestamp.
- FR-02.2 Redact emails, phone numbers and token-like strings.
- FR-02.3 Do not store IP addresses or personal identifiers.
- FR-02.4 Deduplicate by normalized query + scope per session over a configurable window (default 60s).

### FR-03 Classification
- FR-03.1 Synonym map for common variants (`ML Engineer`, `React JS`, `AI Developer`, `UI UX Designer`).
- FR-03.2 Eight starter clusters: Software/Web, AI/ML, Data & Analytics, Mobile, Design & Creative, Digital Marketing, Engineering, Academic & Documentation.
- FR-03.3 Role-first cluster matching, then keyword matching; unknown queries become "Unclassified".
- FR-03.4 Administrators can add/edit/deactivate clusters and keywords; synonyms are deterministic.

### FR-04 Owner dashboard
- FR-04.1 Summary: total unmet searches, unique demanders, distinct roles, unclassified, most requested skill, fastest-growing cluster, last signal, campus-attributed signals.
- FR-04.2 Filters: date range (7/30/90/all), search type, cluster.
- FR-04.3 Visuals: top roles bars, cluster donut, interest-over-time line, state breakdown, roles table.
- FR-04.4 Empty charts show helpful empty states; no hardcoded values.

### FR-05 State Admin dashboard
- FR-05.1 Strict state scoping in UI and database.
- FR-05.2 Campus breakdown only for explicit campus search scope.
- FR-05.3 Review and suggest classifications; no global taxonomy changes; no other-state data.

### FR-06 Detail view
- FR-06.1 Normalized role, cluster, related sanitized phrases, attempts, distinct requesters, trend, search types, last searched.
- FR-06.2 State distribution for Owner; campus distribution where available.
- FR-06.3 No requester identity or private activity.

### FR-07 Review workflow
- FR-07.1 Unclassified queue with classify, apply-mapping and irrelevant actions.
- FR-07.2 Reason notes recorded in the audit log.
- FR-07.3 State Admin suggestions audited but do not mutate global taxonomy.

### FR-08 Data & security
- FR-08.1 Tables: `search_demand_events`, `demand_clusters`.
- FR-08.2 RLS: public INSERT for zero results only; no public SELECT; Owner full; State Admin own state; cluster writes Owner-only.
- FR-08.3 Live aggregation through a `SECURITY DEFINER` RPC with state validation.
- FR-08.4 No service-role key in frontend.

## 7. Non-functional requirements

| Requirement | Target |
|---|---|
| Performance | Search response unchanged; event write non-blocking |
| Privacy | Aggregated analytics only; no PII, no IP |
| Accuracy | No fabricated events, no assumed geography, no fake charts |
| Accessibility | Semantic controls, readable labels, keyboard-accessible dialogs |
| Responsiveness | Desktop, tablet, mobile; no horizontal overflow |
| Auditability | Every classification decision recorded |
| Extensibility | Clusters and synonyms editable as data, not code |

## 8. Analytics definitions

- **Unmet search** = a successfully executed search with `resultCount = 0`.
- **Unique demander** = distinct privacy-safe session reference.
- **Distinct role in demand** = unique normalized classified role.
- **Emerging demand** = current-period searches greater than previous equivalent period; percentage shown only when previous > 0.
- **Supply gap** (future) = demand signals vs active, approved, discoverable freelancers with the skill; never presented as confirmed bookings.

## 9. Dependencies and risks

| Dependency / risk | Mitigation |
|---|---|
| Live backend not yet wired | Demo mode documented; migration supplied; live integration is separate work |
| Misclassification | Deterministic role-first mapping, confidence score, manual review queue |
| Duplicate inflation | Session + time-window dedupe; attempts vs distinct requesters reported separately |
| False geography | Scope only from actual search context; unknown stays unassigned |
| Privacy | No PII/IP; RLS blocks raw reads; RPC aggregation |
| Demand mistaken for revenue | UI labels explicitly state search interest, not customers or bookings |

## 10. Acceptance scenarios

Scenarios A–G from the feature brief are covered by the implementation and browser suite: missing freelancer, existing freelancer, repetition, state separation, classification, privacy and mobile. See `FINAL_TEST_REPORT.md` and `DEMAND_INTELLIGENCE.md`.

## 11. Future roadmap

1. Campus and Department scoped demand views.
2. Configurable undersupplied threshold (1–3 results) as a separate metric.
3. Supply-gap analysis against discoverable freelancer skills.
4. Skill recommendation suggestions sent to Skills Admins.
5. Export of aggregate analytics for accredited institutions.
6. Server-side aggregation RPC and rate limiting when live backend is connected.

## 12. Delivery status

- Implemented in demo mode, tested with 72 browser checks, deployed to Vercel.
- Migration `006_demand_intelligence.sql` authored; **requires manual application** to a live Supabase/Neon database when credentials are provisioned.
- No fake production demand seeded; no production permissions altered.
