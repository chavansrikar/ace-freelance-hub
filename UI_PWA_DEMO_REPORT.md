# UI Responsiveness, PWA & Demo Setup — Change Report

Branch: `feature/ui-pwa-demo-v1-3`. Existing architecture, routes, roles, data and deployment config preserved.

## Changed files

| File | Change |
|---|---|
| `src/pages/public/Auth.tsx` | Wider, compact registration shell; three labelled sections (A account, B academic identity, C completion); two-column desktop layout, single-column mobile; restored missing password + confirm fields; compact demo-account grid on login; admin roles now route to `/admin`. |
| `src/components/ui/index.tsx` | New reusable `PasswordInput` with accessible show/hide eye toggle. |
| `src/pages/public/V11.tsx` | Invitation acceptance password fields now use `PasswordInput`. |
| `src/components/shared/AcademicSelector.tsx` | `compact` mode reduces gaps for desktop screen fit; cascading resets unchanged. |
| `src/lib/constants.ts` | Added four `@campusfreelancehub.demo` admin demo accounts to the login quick-fill list and `DEMO_ADMIN_ACCOUNTS` scope map. |
| `src/data/seed.ts` | Added the four demo admin users with correct state/campus/course/department links. |
| `src/context/AppContext.tsx` | localStorage migration now merges seed-only demo admin accounts into existing saved data without overwriting user records. |
| `public/manifest.webmanifest`, `public/icon*.png`, `public/icon.svg`, `public/apple-touch-icon.png` | PWA manifest and brand icons (192/512, maskable, Apple touch). |
| `public/sw.js` | Conservative service worker: precaches app shell/static assets only; never caches auth, Supabase, admin, messaging, proposals or protected routes. |
| `public/offline.html` | Standalone offline fallback page. |
| `index.html` | Manifest, theme colour, apple mobile meta, icons and `viewport-fit=cover`. |
| `src/main.tsx` | Service worker registration in production builds only. |
| `src/components/shared/InstallPrompt.tsx`, `src/components/layout/index.tsx` | Optional install prompt in the public footer; safe-area aware footer. |
| `src/index.css` | Safe-area padding, 100dvh, keyboard-friendly mobile inputs, touch target refinements. |
| `scripts/seed-demo-admins.mjs`, `scripts/reset-demo-admins.mjs`, `package.json`, `.env.example` | Idempotent Supabase Auth demo seeding and safe reset commands; server-only env template. |
| `src/pages/public/Overview.tsx`, `src/App.tsx`, `src/components/layout/index.tsx` | 11-slide pitch-deck overview at `/overview` and `/pitch-deck`, with presentation mode, keyboard navigation and header/footer/topbar links. |
| `DEMO_ADMIN_SETUP.md` | Demo account table, setup/reset commands, security rules and full hierarchy walkthrough. |

## UI/UX refinement pass

- Global `:focus-visible` ring, reduced-motion support and consistent card/button transitions.
- Public navigation now shows an animated active underline; header spacing and alignment remain single-row.
- App layout gains a thumb-friendly **bottom navigation** (Home, Explore, Inbox, Profile) below `lg`, with safe-area padding and content offset so nothing is covered.
- Modals use `92dvh` and safe-area padding on mobile.
- Dashboards now end with a reusable **"Keep moving"** panel (quick links, contextual getting-started checklist and campus/platform pulse) so the lower area is useful rather than blank. Grid tracks are constrained on mobile to prevent long text from stretching layouts.

## Database migrations

**None added.** Existing migrations already provide `users.intro`, academic columns, state/campus/department admin RLS and append-only audit logging (`001`–`005`). The demo seeder uses Supabase Auth for identities, so no plaintext password column was introduced.

## Verification executed

| Check | Result |
|---|---|
| `npx tsc --noEmit` | ✅ 0 errors |
| `npm run build` | ✅ JS 677 KB / gzip 181 KB; CSS 41 KB / gzip 7.7 KB |
| PWA assets emitted to `dist/` | ✅ manifest, icons, sw.js, offline.html all present |
| Local preview route checks (11 routes) | ✅ `/`, `/register`, `/login`, manifest, sw, offline, icons, `/projects`, `/admin` all 200 |
| Demo account data integrity | ✅ 4 accounts with correct role/state/campus/course/department |
| Seeder production guard | ✅ refuses without `DEMO_ENV=staging` + `ALLOW_DEMO_SEED=true` |
| Password eye toggle | ✅ reusable on login, registration, invitation acceptance |

## Security notes

- Password fields use a focusable eye toggle with `aria-label`/`aria-pressed`.
- Service worker never intercepts cross-origin, Supabase, `/auth`, `/storage`, `/api`, `/app`, `/admin`, `/invite` or message/proposal routes; protected pages are never cached offline.
- Demo seeder uses the service-role key server-side only, hashes passwords via Supabase Auth, prints temporary credentials once, and refuses production.
- Existing RLS policies were not weakened; no new role values were introduced.

## Manual QA checklist (browser)

1. Desktop 1366×768 / 1440×900 / 1920×1080: registration shows sections A/B/C side by side with no clipped fields.
2. Mobile 360px: single-column registration, dependent dropdowns reset correctly, keyboard does not cover active field.
3. Toggle password visibility on login, registration and invitation acceptance.
4. Install the PWA from a supported browser; launch in standalone mode; verify offline page appears with network disabled.
5. Confirm private/admin pages are unavailable offline and auth still works online.
6. Sign in with all four `.demo` admin accounts and verify scoped dashboards.
7. Run the walkthrough in `DEMO_ADMIN_SETUP.md`, including Owner direct Campus Admin fallback.
8. Regression: project posting, proposals, freelancer discovery, Quick Tasks, messaging, admin portals.

## Limitations

- No automated E2E/browser runner is installed; the manual checklist above is recommended before a live multi-user rollout.
- The app is a PWA, not a native Android/iOS app; a future Capacitor wrapper remains possible.
- Browser demo mode is per-device `localStorage`; live backend CRUD wiring remains an integration task.
- Bundle remains a single chunk (~181 KB gzip); route-level code splitting is a follow-up.
