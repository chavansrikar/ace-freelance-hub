# Design System — Campus Freelance Hub V1

## 1. Visual identity

An original, warm, editorial SaaS identity: ivory canvas, deep charcoal type, violet as the action colour, lavender for highlights, soft blush and sage for secondary meaning. The feel is calm and premium rather than loud or gamified.

## 2. Colour tokens

| Token | Hex | Usage |
|---|---|---|
| Warm Ivory | `#FAF9F6` | Default app background |
| Deep Charcoal | `#25242C` | Primary text, dark surfaces |
| Muted Lavender | `#A99BEA` | Highlights, hover states, gradients |
| Deep Violet | `#7965C1` | Primary buttons, links, focus, brand |
| Soft Blush | `#F4E9ED` | Quick Task / warm accents |
| Muted Sage | `#DCE8DF` | Success, verified, positive status |
| White | `#FFFFFF` | Cards, elevated surfaces |

Dark theme swaps background to `#18171D`, surface to `#232229`, text to `#F5F3EF`, muted to `#A8A5B2`, border to `#35333D`. Tokens are CSS variables so theme switching is a single class toggle.

## 3. Typography

- **Plus Jakarta Sans** — headings, brand, numbers (weight 700–800, tight tracking)
- **Inter** — body and UI text (400–600)
- **DM Sans** — optional accent labels

Scale: 4xl/3xl display hero · 2xl/3xl section titles · xl card titles · sm body · xs meta · 10–11px micro-labels with uppercase tracking for eyebrows.

## 4. Shape, depth, spacing

- Radius: `xl` for inputs/buttons (12px), `2xl` for cards (16px), `3xl` for modals/hero panels (24px)
- Shadows: `soft` for resting cards, `lift` for hover; no heavy stacking
- Spacing: 4px base grid; card padding 20–24px; section rhythm 64–80px
- Borders: hairline `var(--border)`; violet tint on interactive hover
- Motion: 150–250ms transitions; fade-up for page arrival; 200ms step transitions in the Quick Task wizard; no looping animation

## 5. Component inventory

`src/components/ui/`: Button (primary/ghost/soft/danger/link, sm/md/lg), Badge (6 tones), Avatar (photo with deterministic initials fallback), Card, Input, Textarea, Select, Modal (portal, Escape/outside close, mobile sheet), StatusPill, Rating, Progress, EmptyState, Tabs (animated underline), Alert, Checkbox, SectionHeading.

`src/components/shared/`: StatCard, ProjectCard, ServiceCard, FreelancerCard, PageHeader, InfoRow, MiniStat, TrendBadge, ProjectStatusTracker.

`src/components/layout/`: Logo, ThemeToggle, PublicLayout, AppLayout, AdminLayout, role-based navigation.

## 6. Patterns

- **Status colour mapping:** green = good/complete, lavender = in progress, amber = needs attention, rose = rejected/suspended, grey = inactive. Always paired with a text label, never colour alone.
- **Empty states:** icon tile, clear title, one-sentence explanation, one primary next action.
- **Forms:** label above control, inline validation alerts at form top, helpful hint text, disabled submit while invalid states where applicable.
- **Data tables:** horizontal scroll on small screens, status pills, row actions as icon buttons with `title`, search + filters above.
- **Navigation:** desktop sidebar; mobile overlay drawer; active state uses violet tint plus text weight.
- **Photo handling:** avatar component degrades to initials on image error; registration/editor validate type and 4 MB size; removal is explicit.

## 7. Accessibility

- Semantic landmarks, labelled inputs, keyboard-operable modals (Escape), visible focus rings via Tailwind focus states.
- Colour never the sole carrier of meaning (status labels included).
- Contrast checked for body text on ivory and white; violet buttons use white text.
- Responsive from 320px upward; no horizontal page scroll on mobile layouts.

## 8. Anti-patterns avoided

Excessive gradients, decorative clutter, full-page splash animations, generic placeholder illustrations, and fabricated data in the UI. Demo data is labelled as sample data wherever it could be mistaken for real activity.
