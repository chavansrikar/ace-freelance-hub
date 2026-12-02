# Deployment — Campus Freelance Hub V1

## 1. Local development

```bash
cd campus-freelance-hub
npm install
npm run dev            # http://localhost:5173
npm run build          # type check + production bundle in dist/
npm run preview        # serve the production build locally
```

No environment variables are required. The app starts in demo mode with seeded sample data.

## 2. GitHub

The repository is initialised locally with a clean commit history and `.gitignore` excluding `node_modules`, `dist`, `.env*`, `.vercel` and logs.

```bash
git remote add origin https://github.com/<owner>/campus-freelance-hub.git
git push -u origin main
```

If the GitHub CLI is authenticated:

```bash
gh repo create campus-freelance-hub --public --source=. --remote=origin --push
```

## 3. Vercel (frontend)

`vercel.json` declares the Vite framework preset, `npm run build`, `dist` output and an SPA rewrite so deep links such as `/app/dashboard` resolve to `index.html`.

Option A — CLI:

```bash
vercel link          # or: vercel --yes for a quick preview
vercel env add VITE_DATA_MODE production   # value: demo
vercel --prod
```

Option B — Dashboard: import the GitHub repository, framework preset Vite, build command `npm run build`, output `dist`, add `VITE_DATA_MODE=demo`, deploy.

Verify: open the production URL, visit `/`, `/login`, `/projects`, sign in with a demo account, and confirm `/app/dashboard` and `/admin` load on direct navigation.

## 4. Backend (optional, Supabase or Neon)

1. Create a Supabase project, or a Neon Postgres database.
2. Run `supabase/migrations/001_schema.sql` → `002_rls.sql` → `003_seed.sql` in that order.
3. On Neon, adapt `current_app_user_id()` as described in `DATABASE_SCHEMA.md`; storage policies are Supabase-only.
4. Copy `.env.example` to `.env.local` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_DATA_MODE=live` once the live adapter is wired.
5. Add the same variables in Vercel → Project → Settings → Environment Variables.
6. Enable Email auth, set the site URL and redirect allow-list, and create private `avatars` / `attachments` buckets if not created by the migration.
7. Never set `SUPABASE_SERVICE_ROLE_KEY` or `DATABASE_URL` as `VITE_*` variables — they must stay server-side only.

### PWA notes

`public/` contains the web manifest, brand icons, `sw.js` and `offline.html`. Vite copies them into `dist/` automatically. The service worker is registered only in production builds and deliberately excludes auth, Supabase, admin, messaging and proposal routes from caching. Installation is progressive enhancement — the site works normally on browsers without install support.

Demo admin accounts are **not** seeded automatically. On staging only, follow `DEMO_ADMIN_SETUP.md` and run `npm run seed:demo-admins` with server-side variables.

## 5. Production checklist

- [x] `npm run build` passes
- [x] SPA rewrite configured for client-side routes
- [x] Secrets excluded from git (`.gitignore`, `.env.example` only)
- [x] Demo mode works with zero configuration
- [x] Remote repository created: https://github.com/chavansrikar/campus-freelance-hub
- [x] Vercel production deployment verified: https://campus-freelance-hub-sandy.vercel.app (all public and deep-link routes returned 200, asset bundle served)
- [x] V1.1 deployed from `feature/admin-hierarchy-v1-1`; new public routes `/campus/apply`, `/campus/:slug`, `/states/:slug`, `/invite/:token` verified at 200
- [ ] Live auth/storage integration when credentials are provisioned

## 6. Rollback

Redeploy the previous Vercel deployment from the Deployments tab. Demo data lives in browser `localStorage`; clearing site data restores the seeded state via the Settings → Reset demo data action.
