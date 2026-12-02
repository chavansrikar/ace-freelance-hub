import { Link } from 'react-router-dom'
import { Mail, ShieldCheck, FileText, ArrowRight } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { PageHeader } from '../../components/shared'

function SimplePage({ eyebrow, title, intro, sections, cta }: { eyebrow: string; title: string; intro: string; sections: { heading: string; body: string }[]; cta?: { label: string; to: string } }) {
  return <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6"><PageHeader eyebrow={eyebrow} title={title} subtitle={intro} />
    <div className="space-y-4">{sections.map((s) => <Card key={s.heading} className="p-6"><h2 className="font-display text-lg font-bold">{s.heading}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p></Card>)}</div>
    {cta && <div className="mt-6"><Link to={cta.to} className="btn-primary">{cta.label} <ArrowRight size={15} /></Link></div>}
  </div>
}

export function ContactPage() {
  return <SimplePage eyebrow="Get in touch" title="Contact Campus Freelance Hub" intro="Questions about your campus, an application, or a marketplace listing? Reach the right team." cta={{ label: 'Register your campus', to: '/campus/apply' }} sections={[
    { heading: 'Platform support', body: 'Use the in-app messaging system once registered, or contact your campus administrator for account and verification questions. Campus administrators are listed on their public campus page where approved.' },
    { heading: 'Campus onboarding', body: 'Institutions can submit a proposal through the campus registration workflow. A State Admin reviews the proposal, may request additional information, and issues a secure administrator invitation after approval.' },
    { heading: 'Safety and reports', body: 'Suspicious users, projects or services can be reported from within the application. Reports are reviewed by administrators with evidence-based moderation and an audit trail.' },
  ]} />
}

export function PrivacyPage() {
  return <SimplePage eyebrow="Legal" title="Privacy Policy" intro="How Campus Freelance Hub handles member information in V1." sections={[
    { heading: 'What we store', body: 'Profile details you provide (name, email, academic identity, skills, biography and portfolio) and marketplace activity such as projects, proposals, messages and reviews. In demo mode this data remains in your browser.' },
    { heading: 'Campus isolation', body: 'Marketplace information is scoped to your campus. Profile pages expose only approved public information; personal contact details and verification documents are never shown publicly.' },
    { heading: 'Your controls', body: 'You can edit your profile, manage your photograph and portfolio, and choose profile visibility where the setting is available. Administrators may suspend accounts following a documented review.' },
    { heading: 'Payments', body: 'V1 does not process payments or store financial information. Budgets and prices shown in the marketplace are display-only.' },
  ]} />
}

export function TermsPage() {
  return <SimplePage eyebrow="Legal" title="Terms of Service" intro="Ground rules for using the Campus Freelance Hub marketplace." sections={[
    { heading: 'Accurate academic information', body: 'Members must provide accurate academic details. Submitting a registration form does not verify college membership; campus administrators review academic claims separately.' },
    { heading: 'Fair collaboration', body: 'Do not post misleading projects, duplicate proposals, impersonate other members or submit spam. Suspicious activity is investigated by administrators with recorded evidence.' },
    { heading: 'No payments in V1', body: 'This release has no payment, escrow or payout functionality. Any budget or price shown is informational only and must not be treated as a completed transaction.' },
    { heading: 'Availability', body: 'The service is provided for evaluation as a functional V1 product. Features may change as the platform evolves.' },
  ]} />
}

export function AboutPageV12() {
  return <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6"><div className="text-center"><Badge tone="lavender"><ShieldCheck size={12} /> Independent marketplace</Badge><h1 className="mt-3 font-display text-4xl font-extrabold">Built for campus talent, not campus administration.</h1><p className="mx-auto mt-3 max-w-2xl text-sm text-muted">Campus Freelance Hub is an independent marketplace that connects students, faculty and alumni through verified campus communities — with the discoverability of a global freelancing platform and the trust of a local network.</p></div>
    <div className="mt-8 grid gap-4 sm:grid-cols-3">{[
      { icon: <ShieldCheck size={20} />, t: 'Verified communities', d: 'Approved campuses, transparent statuses and administrator review.' },
      { icon: <FileText size={20} />, t: 'Academic identity', d: 'State, college, course, department and skills classified consistently.' },
      { icon: <Mail size={20} />, t: 'Real collaboration', d: 'Proposals, project messaging, deliverables and reviews in one place.' },
    ].map((f) => <Card key={f.t} className="p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/18 text-violet">{f.icon}</span><h3 className="mt-4 font-display font-bold">{f.t}</h3><p className="mt-2 text-sm text-muted">{f.d}</p></Card>)}</div>
    <div className="mt-6 text-center"><Button onClick={() => { window.location.href = '/projects' }}>Explore the marketplace <ArrowRight size={15} /></Button></div>
  </div>
}
