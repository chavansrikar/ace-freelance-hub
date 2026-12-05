# Product Rename — ACE Freelance Hub

The product is now **ACE Freelance Hub** everywhere. This was a rename only: no marketplace feature, role, permission or data record was changed.

## What changed

| Area | Before | After |
|---|---|---|
| Product name | Campus Freelance Hub | ACE Freelance Hub |
| Package / repo name | campus-freelance-hub | ace-freelance-hub |
| Vercel project | campus-freelance-hub | ace-freelance-hub (same team/infrastructure, project ID unchanged) |
| GitHub repository | chavansrikar/campus-freelance-hub | chavansrikar/ace-freelance-hub |
| PWA short name | CFH | AFH |
| PWA icon letter | C | A (192/512/maskable/Apple icons regenerated) |
| Demo admin emails | *@campusfreelancehub.demo | *@acefreelancehub.demo |
| Browser storage keys | cfh_* | afh_* |
| Service worker cache | cfh-static-v1 | afh-static-v1 |
| Public URLs in docs/tests | campus-freelance-hub-sandy.vercel.app | ace-freelance-hub-sandy.vercel.app |

All 100 textual occurrences across 43 files were renamed, including code, migrations' comments, documentation, pitch deck, demo scripts, tests and configuration.

## Deployment

- Vercel project renamed in place: `vercel project rename campus-freelance-hub ace-freelance-hub`.
- New production alias created and verified: **https://ace-freelance-hub-sandy.vercel.app**
- Legacy alias **https://campus-freelance-hub-sandy.vercel.app** still resolves to the same deployment for continuity.
- Vercel Authentication (SSO protection) disabled for public demo access on the renamed project.
- Production verified: `/`, `/register`, `/overview`, `/impact`, `/demo-guide`, manifest and icons return 200; title and manifest now read "ACE Freelance Hub".

## Verification

- `npx tsc --noEmit` ✅ · `npm run build` ✅
- Browser suite **72 / 72 PASS** against the renamed production URL, including manifest name and all role/demo flows.
- No remaining `Campus Freelance Hub`, `campus-freelance-hub`, `campusfreelancehub`, `CFH` or `cfh_` strings in tracked source (excluding git history and node_modules).

## Notes

- Changing `afh_*` localStorage keys means existing browser demo data resets once; the seeded sample data reloads automatically.
- Git history intentionally retains the old commits — the rename is a new commit on `main`.
- Supabase/Neon table names were not changed; only product-facing names were renamed.
