# Demand Intelligence / Unmet Demand Analytics — V1.4

## What it does

Every **successfully executed** freelancer, skill, service or project search that returns **zero** results becomes a privacy-safe demand signal. The platform can now see which talent the community needs but cannot find — without inventing data or misleading users.

## Files changed

| File | Purpose |
|---|---|
| `src/lib/demand.ts` | Query sanitisation, synonym normalization, deterministic taxonomy classification, PII redaction, session dedupe, date/trend helpers |
| `src/data/seed.ts` | Eight editable demand clusters; **no seeded demand events** |
| `src/context/AppContext.tsx` | `recordDemandEvent`, `reviewDemandEvent`, `addDemandCluster`, `updateDemandCluster` with audit logging and localStorage migration |
| `src/pages/public/Explore.tsx` | Explicit submit buttons on project/freelancer/service search; zero-result events recorded once per query/scope/window; honest empty state |
| `src/pages/admin/Demand.tsx` | Owner + State Admin Demand Intelligence dashboards, charts, role/cluster detail, unclassified review, taxonomy management |
| `src/App.tsx`, `src/components/layout/index.tsx` | `/admin/demand` route with role guard and nav entries |
| `supabase/migrations/006_demand_intelligence.sql` | `search_demand_events`, `demand_clusters`, indexes, RLS |

## Tracking rules

- Only `resultCount === 0` after an actual search is recorded; no keystroke or autocomplete tracking.
- Same normalized query + scope within 60 seconds is deduplicated per session.
- Text is sanitized to 120 characters; emails, phone numbers and token-like strings are redacted.
- No IP addresses, names, emails or profile IDs are stored. A random per-session `requesterRef` counts distinct demanders without identifying them.
- Geographic scope comes from the **actual search context**. Guests get no campus/state attribution; a signed-in member browsing their campus gets that campus/state.
- Existing matches are never counted: "Python Developer" with results produces no event.

## Classification

Deterministic mapping first: synonyms (`ML Engineer` → `Machine Learning Engineer`, `React JS` → `React Developer`, `UI UX Designer` → `UI/UX Designer`) and cluster keyword/role lookups from `demand_clusters`. Unknown phrases stay **unclassified** for review. No unreliable AI classification is used.

## Dashboards

Owner `/admin/demand`:
- Total unmet searches, unique demanders, distinct roles, unclassified queries, most requested skill, fastest-growing cluster.
- Date range (7/30/90/all), search type and cluster filters.
- Top roles bar chart, cluster donut, search-interest line chart, state-wise breakdown, most-requested roles table, unclassified review, cluster management.

State Admin `/admin/demand`:
- Strictly filtered to events whose `state_id` equals the admin's assigned state; other states are excluded in the UI and by RLS.
- Campus-wise breakdown only for campuses explicitly recorded with the search.
- Can review and suggest classifications but cannot change global taxonomy or access other states.

Campus Admin and Department Admin have no demand route; the architecture is ready for future scoped views.

## Security & RLS

- `search_demand_events`: public INSERT only for zero-result events with length checks; no public SELECT. Owner reads all, State Admin reads only their state. Updates require admin scope.
- `demand_clusters`: readable by all, writable only by Owner.
- Aggregation for a live deployment should use a `SECURITY DEFINER` RPC that validates the caller's state assignment. Direct anonymous table reads are blocked.
- No service-role key is referenced in frontend code.

## Live deployment note

The V1.4 UI runs in demo mode using browser-local state. To activate live analytics, apply migration `006` to Supabase/Neon, wire `recordDemandEvent` to the events table (or a validated RPC), and implement the aggregation RPC. No production data was seeded and no production permissions were changed in this release.

## Tests

The browser suite covers: honest zero-result empty state, event creation, Owner visibility and role detail, State Admin scoped view and privacy (no requester identity exposed). Run `npm run test:e2e`.
