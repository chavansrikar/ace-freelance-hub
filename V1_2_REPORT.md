# V1.2 Delivery Report — Academic Profiles & Marketplace Homepage

Branch: `feature/academic-profiles-v1-2`. No existing screens, accounts or records were removed.

## Implemented

### 1. Academic user classification
- Reusable `AcademicSelector` component with dependent dropdowns: **State → College → Course → Department/Branch → Skills**.
- Only active campuses, active courses, active departments and active recommended skills are shown.
- Changing a parent selection resets all dependent fields; a short "Loading options…" state is shown on state change.
- Departments without configured skills show a clear empty message; custom skills can still be added.
- Registration now captures full name, photo, email, phone, role, short professional introduction and academic identity.
- `RegisterInput` persists `stateId`, `courseId`, `departmentId` and `intro` alongside existing fields.

### 2. Editable profiles
- `EditProfile` includes a dedicated **Academic identity & skills** section and a separate **Professional introduction** section (short intro + full biography).
- Changing college, course or department resets verification status to `pending` for campus re-review.
- `MyProfile` shows the academic identity block and separates it from professional skills.
- Photo upload/remove, GitHub/LinkedIn, portfolio and profile completion retained.

### 3. Role-specific profile auditing
- New `/admin/profile-audit` page with role-scoped data and filters for state, college, course, department, role and verification status.
- Platform Owner sees all states; State Admin only their state; Campus Admin only their college; Department Admin only their department.
- Inspect modal shows academic identity, skills, biography, portfolio and recent administrative changes for that profile.
- Verify, suspend (reason required) and escalate actions write to the existing append-only audit log.
- Prominent notice: a completed registration form is not proof of verified college membership.

### 4. Public homepage
- Placeholder college branding removed — no fictional college is presented as platform identity.
- Independent **CAMPUS FREELANCE HUB** identity with the requested headline and supporting description.
- Navigation, hero with search and both primary actions, eight featured categories, featured freelancer cards (photo, college, department, skills, bio, portfolio, View Profile), latest public projects from the existing database (title, description, budget, skills, campus, owner role, View Details), four-step How It Works, Faculty Quick Tasks, campus onboarding CTA and footer with About, Explore Projects, Find Freelancers, Campus Registration, Contact, Privacy Policy and Terms of Service.
- New public pages `/contact`, `/privacy`, `/terms` so every footer link is functional.
- Homepage search pre-fills the Explore Projects query (`?q=`).

### 5. Marketplace-first experience
- Unauthenticated visitors can browse the homepage, projects, freelancers, services and public state/campus pages.
- Publishing, applying, hiring, private messaging, profile editing and dashboards remain behind `RequireAuth` / verification gates.
- Fixed V1.1 gap: admin route guard now accepts all four administrative roles.

### 6. Database
- `005_v1_2_profiles.sql` adds `users.intro`, academic indexes, guarded FKs and RLS read policies for state/department admins. Additive and re-runnable.

## Verification executed

| Check | Result |
|---|---|
| `npx tsc --noEmit` | ✅ 0 errors |
| `npm run build` | ✅ JS 673 KB / gzip 180 KB, CSS 39 KB / gzip 7.5 KB |
| Placeholder scan in rendered source | ✅ No Northbridge string in any `.tsx` |
| Local preview route checks (12 routes) | ✅ All 200 |
| Bundle content check | ✅ New headline and introduction field present |

## Manual browser QA checklist

1. Register with Telangana → ACE Engineering College → B.Tech → CSE-AIML; confirm Python and Machine Learning appear as suggested skills and are saved.
2. Change college in registration and verify course/department/skills reset.
3. Log in as the new user; open Edit Profile and confirm academic identity and professional fields are separated.
4. Change academic identity on a verified account and confirm status returns to pending.
5. Campus Admin filters the new profile by course and department; verifies the profile.
6. State Admin inspects the same profile within Telangana and sees its audit history.
7. Platform Owner inspects the profile across all states.
8. Unauthenticated homepage shows no placeholder college and all CTA links work.
9. Campus Registration CTA opens `/campus/apply`.
10. Mobile 360px registration: cascading dropdowns usable, no horizontal overflow.
11. Regression: project posting, proposal submission, freelancer discovery, Quick Tasks and all admin portals still function.

## Known limitations

- Live backend CRUD wiring remains the next integration phase; demo data is local to the browser.
- Automated E2E runner is not installed; the manual matrix above is recommended before multi-user rollout.
- Bundle remains a single chunk; route-level code splitting is a follow-up.
