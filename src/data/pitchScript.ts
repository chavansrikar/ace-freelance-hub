/** Speaker script for the 12-slide, two-minute pitch deck. */
export interface PitchScript {
  id: string
  kicker: string
  title: string
  seconds: number
  lines: string[]
  transition: string
}

export const pitchScripts: PitchScript[] = [
  {
    id: 'vision', kicker: 'Vision', title: 'Your Skills. Your Campus. Your Opportunities.', seconds: 10,
    lines: [
      'Campus Freelance Hub is a marketplace built around the place where trust already exists: the college campus.',
      'Students, faculty and alumni can publish work, offer services and hire each other inside one verified community.',
      'We borrow the discovery experience of Upwork and Fiverr, but we do not inherit their anonymous trust problem.',
    ],
    transition: 'Let’s start with the problem that creates this need.',
  },
  {
    id: 'problem', kicker: 'Problem', title: 'Talent exists. Trust and discovery do not.', seconds: 10,
    lines: [
      'Every campus has skilled students, busy faculty and alumni who want to give back — but the work happens in scattered groups and direct messages.',
      'There is no reliable way to know who is verified, what department they belong to, or whether they have delivered before.',
      'Faculty keep redoing presentation and documentation work themselves, and alumni cannot easily find vetted student talent.',
    ],
    transition: 'So we built a marketplace with a campus boundary around it.',
  },
  {
    id: 'solution', kicker: 'Solution', title: 'One platform, four marketplace motions.', seconds: 10,
    lines: [
      'Projects carry a full brief, budget, deadline and skills. Services are fixed-price packages with delivery time and revisions.',
      'Faculty Quick Tasks turn repetitive academic work into a two-minute post using ready-made templates.',
      'Talent discovery lets clients search verified profiles by course, department and recommended skill.',
    ],
    transition: 'And it serves every part of the campus ecosystem, not just one group.',
  },
  {
    id: 'users', kicker: 'Who we serve', title: 'Built for the whole campus ecosystem.', seconds: 10,
    lines: [
      'Students gain paid work, a professional profile, a portfolio and a record of completed projects.',
      'Faculty post briefs and Quick Tasks, review proposals quickly and approve deliverables.',
      'Alumni hire current students, offer services and mentor — creating a real pipeline back into the institution.',
    ],
    transition: 'To make that work at scale, the platform is multi-tenant from day one.',
  },
  {
    id: 'tenancy', kicker: 'Architecture', title: 'Multi-tenant SaaS from day one.', seconds: 10,
    lines: [
      'The hierarchy runs from Platform Owner to State Admin, Campus Admin and Department Admin, down to members.',
      'Every tenant record carries a campus ID, and row-level security prevents cross-campus or cross-state access.',
      'Courses, departments, branding and skills are configuration data — so onboarding the next campus needs no code change.',
      'An append-only audit log records every administrative decision with actor, scope and reason.',
    ],
    transition: 'That structure also powers our strongest differentiator: academic classification.',
  },
  {
    id: 'academic', kicker: 'Differentiator', title: 'Academic identity powers real matching.', seconds: 10,
    lines: [
      'Registration cascades from state to college to course to department, then loads the skills recommended for that department.',
      'A CSE-AIML student sees Python, machine learning and generative AI — not a generic, irrelevant skill list.',
      'Department administrators maintain those recommendations as industry needs change, and we track which skills are rising or stale.',
    ],
    transition: 'Here is how all of that appears in the actual product.',
  },
  {
    id: 'product', kicker: 'Product surface', title: 'A complete V1, not a mockup.', seconds: 10,
    lines: [
      'The public site includes the marketplace, state and campus profiles, campus applications and a full how-it-works experience.',
      'Authenticated users get role dashboards, profiles and portfolios, posting flows, proposals, Quick Tasks, messaging and notifications.',
      'Administrators get fourteen-plus screens across four levels, and the project lifecycle runs from open brief to reviewed completion.',
    ],
    transition: 'None of that matters without trust, so let’s talk about security.',
  },
  {
    id: 'security', kicker: 'Trust', title: 'Security is infrastructure.', seconds: 10,
    lines: [
      'Authentication and row-level security are enforced on the backend, not just by hiding buttons in the interface.',
      'Messages require conversation membership, and role or verification escalation is blocked by database policy.',
      'Invitations are random, expiring tokens — no passwords in links, logs or audit records.',
      'Moderation is evidence-based with human review; a flag is a signal, never a verdict.',
    ],
    transition: 'And the product is already demonstrable today.',
  },
  {
    id: 'traction', kicker: 'Demo & traction', title: 'Demonstrable with zero credentials.', seconds: 10,
    lines: [
      'The live demo includes sample campuses, users, projects, services, proposals and audit history — enough to walk through every workflow.',
      'Seven documented demo accounts cover all roles, including four administrators seeded through a secure, idempotent Supabase script.',
      'The production build is deployed on Vercel with route-level checks, and a browser suite validates sixty-seven scenarios.',
    ],
    transition: 'Let’s look at where this goes next and how it makes money.',
  },
  {
    id: 'roadmap', kicker: 'Roadmap', title: 'Where this goes next.', seconds: 10,
    lines: [
      'The next phase is the live data layer, real authentication, storage and search — then smart matching and real-time collaboration.',
      'Skill verification, escrow and milestones follow once liquidity and compliance are ready.',
      'Revenue starts with annual campus subscriptions, with transaction fees only after payments are live.',
      'Longer term: internships, events, custom campus themes and a public API for university systems.',
    ],
    transition: 'This work is being carried by a small, focused team.',
  },
  {
    id: 'demand-problem', kicker: 'Demand Intelligence · Problem', title: 'Empty searches are lost intelligence.', seconds: 10,
    lines: [
      'When a faculty member searches for an AI Engineer and finds nobody, the old experience ended at an empty page.',
      'That empty result tells us exactly which skill the campus needs but cannot supply — and which department should act.',
      'We turned that lost signal into a structured, privacy-safe demand event, with no invented statistics.',
    ],
    transition: 'Here is how a search becomes an insight.',
  },
  {
    id: 'demand-capture', kicker: 'Demand Intelligence · Mechanism', title: 'A search becomes a structured demand signal.', seconds: 10,
    lines: [
      'A submitted search runs first. Only if it genuinely returns zero results do we record it.',
      'We redact personal data, normalize the phrase and classify it through a deterministic synonym and cluster map.',
      'Session-level deduplication stops repeated clicks inflating demand, and unknown phrases go to an Unclassified queue.',
      'Attempts and distinct requesters stay separate so the number means something.',
    ],
    transition: 'And administrators see the result immediately.',
  },
  {
    id: 'demand-dashboards', kicker: 'Demand Intelligence · Product', title: 'Dashboards turn signals into decisions.', seconds: 10,
    lines: [
      'The Platform Owner sees global demand: top roles, clusters, states, trends and emerging skills.',
      'The State Admin sees only their own state, with campus breakdowns only where the search truly had a campus scope.',
      'Both can open a role to see sanitized phrases and counts — never individual searchers — and resolve unclassified terms.',
    ],
    transition: 'This is built on the same governance model as the rest of the platform.',
  },
  {
    id: 'demand-trust', kicker: 'Demand Intelligence · Governance', title: 'Privacy and accuracy are built in.', seconds: 10,
    lines: [
      'Row-level security permits public zero-result writes but blocks public reads of demand analytics.',
      'Owners can manage the taxonomy; State Admins can review and suggest, never change global rules or see other states.',
      'We label these as search-interest signals, not customers or bookings — and the full PRD is one click away.',
    ],
    transition: 'Let me introduce the team behind it.',
  },
  {
    id: 'team', kicker: 'The team', title: 'Built by a focused product team.', seconds: 10,
    lines: [
      'Chavan Srikar leads the product and technical direction, coordinating architecture, integration and final quality.',
      'Arukala Karthik and Muddam Jaswanth contribute across the build, bringing the platform to its current working state.',
      'Keeping one team and one design system is why the screens feel like a single product rather than disconnected modules.',
    ],
    transition: 'Let me close with the core reason this can scale.',
  },
  {
    id: 'close', kicker: 'Closing', title: 'Build the freelance layer of every campus.', seconds: 10,
    lines: [
      'One campus proves the model. The state and department hierarchy makes the next campus a configuration exercise, not a rebuild.',
      'More members create more work; more work attracts more talent; better matching brings more campuses into the network.',
      'We are not trying to replace global marketplaces — we are making the local, trusted layer they cannot provide.',
      'Join your campus, or register your institution, and let’s prove it together.',
    ],
    transition: 'That’s the pitch — happy to walk through any part of the product.',
  },
]
