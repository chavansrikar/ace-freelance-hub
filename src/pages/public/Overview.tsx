import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, ArrowLeft, X, Presentation, Target, Layers3, Users, BriefcaseBusiness,
  Sparkles, ShieldCheck, GraduationCap, Building2, ChartNoAxesCombined, Rocket,
  CheckCircle2, Network, Zap, Globe2, TrendingUp, CircleDollarSign,
  Play, Pause, MapPin, FileCheck2, NotebookPen, Copy, Search,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge, Button, Card } from '../../components/ui'
import { PLATFORM_NAME } from '../../lib/constants'
import { pitchScripts } from '../../data/pitchScript'

type Slide = { id: string; kicker: string; title: string; icon: ReactNode; body: ReactNode }

function SlideShell({ slide, index, total, compact = false }: { slide: Slide; index: number; total: number; compact?: boolean }) {
  return <div className={compact ? '' : 'card overflow-hidden'}>
    <div className={compact ? '' : 'border-b border-app bg-gradient-to-r from-lavender/15 via-blush/20 to-sage/20 px-6 py-5 sm:px-8'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet text-white shadow-soft">{slide.icon}</span><div><div className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">Slide {String(index + 1).padStart(2, '0')} / {total} · {slide.kicker}</div><h2 className="font-display text-xl font-extrabold sm:text-2xl">{slide.title}</h2></div></div>
        <Badge tone="gray">{PLATFORM_NAME}</Badge>
      </div>
    </div>
    <div className={compact ? 'py-2' : 'px-6 py-7 sm:px-8'}>{slide.body}</div>
  </div>
}

function Bullets({ items }: { items: string[] }) {
  return <div className="grid gap-2 sm:grid-cols-2">{items.map((i) => <div key={i} className="flex items-start gap-2 rounded-xl border border-app p-3 text-sm"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />{i}</div>)}</div>
}

export default function Overview() {
  const { data } = useApp()
  const [index, setIndex] = useState(0)
  const [presenting, setPresenting] = useState(false)
  const [autoplay, setAutoplay] = useState(true)
  const [showNotes, setShowNotes] = useState(false)
  const [copied, setCopied] = useState(false)
  const projects = data.projects.length
  const services = data.services.length
  const verified = data.users.filter((u) => u.verification === 'verified').length

  const slides: Slide[] = [
    {
      id: 'vision', kicker: 'The vision', title: 'Your Skills. Your Campus. Your Opportunities.', icon: <Rocket size={20} />,
      body: <div className="grid items-center gap-8 lg:grid-cols-2"><div><p className="text-base leading-relaxed text-muted">Campus Freelance Hub is an independent, multi-campus freelancing marketplace. It gives students, faculty and alumni one trusted place to publish work, offer services, hire talent and collaborate — inside their own verified college community.</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/register" className="btn-primary">Join your campus <ArrowRight size={15} /></Link><Link to="/projects" className="btn-ghost">Explore marketplace</Link></div><p className="mt-4 text-xs text-muted">Premium marketplace UX inspired by Upwork, Fiverr, Freelancer and Contra — with a campus trust layer they do not have.</p></div>
        <div className="rounded-3xl bg-gradient-to-br from-violet via-[#8a76cc] to-lavender p-8 text-white"><div className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">One-line pitch</div><p className="mt-4 font-display text-2xl font-extrabold leading-snug">We turn every college into its own trusted freelance economy.</p><div className="mt-8 grid grid-cols-3 gap-3 text-center">{[['States', data.states.length], ['Campuses', data.campuses.length], ['Members', data.users.length]].map(([l, v]) => <div key={String(l)} className="rounded-xl bg-white/15 p-3"><div className="font-display text-2xl font-extrabold">{v}</div><div className="text-[10px] text-white/70">{l}</div></div>)}</div></div></div>,
    },
    {
      id: 'problem', kicker: 'The problem', title: 'Talent exists on campus. Trust and discovery do not.', icon: <Target size={20} />,
      body: <div className="grid gap-6 lg:grid-cols-2"><div><p className="text-sm leading-relaxed text-muted">Students need paid work and a portfolio. Faculty need fast academic help. Alumni want to hire and mentor. Today these conversations happen in scattered WhatsApp groups, notice boards and personal DMs — with no verification, no escrow of reputation and no shared record of work.</p><div className="mt-4 space-y-2 text-sm"><div className="flex gap-2"><span className="text-rose-500">✗</span> No verified academic identity or accountability</div><div className="flex gap-2"><span className="text-rose-500">✗</span> Faculty repeat PPT, notes and question-bank work themselves</div><div className="flex gap-2"><span className="text-rose-500">✗</span> Alumni cannot find vetted student talent</div><div className="flex gap-2"><span className="text-rose-500">✗</span> Global platforms feel impersonal and unsafe for campuses</div></div></div>
        <Card className="p-6"><div className="text-xs font-bold uppercase tracking-[0.2em] text-violet">Our answer</div><h3 className="mt-2 font-display text-xl font-bold">A marketplace with a campus boundary</h3><p className="mt-2 text-sm text-muted">Every user is classified State → College → Course → Department → Skills. Every project, proposal, conversation and review stays inside that boundary, with administrators at four levels keeping it healthy.</p><Badge tone="sage" className="mt-4">Verified community · Isolated data · Real work</Badge></Card></div>,
    },
    {
      id: 'solution', kicker: 'The solution', title: 'One platform, four marketplace motions', icon: <Layers3 size={20} />,
      body: <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
        { icon: <BriefcaseBusiness size={18} />, t: 'Projects', d: 'Post detailed briefs with budget, deadline, skills and attachments; receive and manage proposals.' },
        { icon: <Sparkles size={18} />, t: 'Services', d: 'Fixed-price packages with delivery time and revisions — Fiverr-style discovery inside campus.' },
        { icon: <Zap size={18} />, t: 'Faculty Quick Tasks', d: 'Six templates turn PPTs, question banks, lab manuals and posters into a two-minute post.' },
        { icon: <Users size={18} />, t: 'Talent discovery', d: 'Search verified profiles by skill, course and department; invite freelancers directly.' },
      ].map((x) => <Card key={x.t} className="p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/18 text-violet">{x.icon}</span><h3 className="mt-3 font-display font-bold">{x.t}</h3><p className="mt-1 text-sm text-muted">{x.d}</p></Card>)}</div>,
    },
    {
      id: 'users', kicker: 'Who it serves', title: 'Built for the whole campus ecosystem', icon: <Users size={20} />,
      body: <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[
        { icon: <GraduationCap size={18} />, t: 'Students', d: 'Professional profile, skills, portfolio, services, proposals, earnings-ready work history.' },
        { icon: <FileCheck2 size={18} />, t: 'Faculty', d: 'Post projects and Quick Tasks, review proposals, approve deliverables, hire quickly.' },
        { icon: <BriefcaseBusiness size={18} />, t: 'Alumni', d: 'Hire current students, offer services, mentor and share industry experience.' },
      ].map((x) => <Card key={x.t} className="p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage text-[#3f6b52]">{x.icon}</span><h3 className="mt-3 font-display font-bold">{x.t}</h3><p className="mt-1 text-sm text-muted">{x.d}</p></Card>)}</div>,
    },
    {
      id: 'tenancy', kicker: 'Architecture', title: 'Multi-tenant SaaS from day one', icon: <Network size={20} />,
      body: <div><div className="flex flex-wrap items-center gap-2 text-sm font-semibold"><span className="chip">Platform Owner</span><ArrowRight size={14} /><span className="chip">State Admin</span><ArrowRight size={14} /><span className="chip">Campus Admin</span><ArrowRight size={14} /><span className="chip">Department / Skills Admin</span><ArrowRight size={14} /><span className="chip">Members</span></div>
        <Bullets items={[
          'Every tenant-scoped record carries campus_id; RLS enforces state, campus and department isolation.',
          'Approved campuses can be onboarded through a public application workflow with admin review.',
          'Campus branding, courses, departments and skill taxonomy are data — not code changes.',
          'Append-only audit log records every administrative decision with actor, scope and reason.',
          'Secure expiring invitations replace shared passwords; no credentials in URLs or logs.',
        ]} />
        <div className="mt-4 rounded-xl bg-lavender/10 p-4 text-xs text-violet">Postgres migrations 001–005 include 44+ tables, indexes, foreign keys and role-aware policies; compatible with Supabase and adaptable to Neon.</div></div>,
    },
    {
      id: 'academic', kicker: 'Differentiator', title: 'Academic identity powers real matching', icon: <GraduationCap size={20} />,
      body: <div><div className="flex flex-wrap items-center gap-2 text-sm font-semibold"><span className="chip">State</span><ArrowRight size={14} /><span className="chip">College</span><ArrowRight size={14} /><span className="chip">Course</span><ArrowRight size={14} /><span className="chip">Department</span><ArrowRight size={14} /><span className="chip">Skills</span></div>
        <p className="mt-4 text-sm leading-relaxed text-muted">Registration cascades through administrative records, so a CSE–AIML student sees Python, Machine Learning, TensorFlow and Generative AI rather than a generic skill list. Department admins maintain those recommendations as industry needs change, and skill usage analytics show what is rising or stale.</p>
        <Bullets items={[
          'Dependent dropdowns sourced from approved, active campus data',
          'Skills and academic identity stored and edited separately',
          'Changing academic identity returns a verified profile to pending review',
          'Skill usage analytics for departments and admins',
        ]} /></div>,
    },
    {
      id: 'product', kicker: 'Product surface', title: 'A complete V1 experience, not a mockup', icon: < Globe2 size={20} />,
      body: <Bullets items={[
        'Public: homepage, explore projects / freelancers / services, state and campus profiles, campus application, About, How It Works, legal pages.',
        'Authenticated: role dashboards, profile & portfolio, post project / service, proposals, Quick Tasks, messaging, notifications, settings.',
        'Administration: 14+ screens across four levels — users, verification, projects, services, categories, reports, analytics, campuses, invitations, audit and profile auditing.',
        'Lifecycle: Open → Proposal → Selected → In progress → Submitted → Revision → Completed, with deliverables and reviews.',
        'Installable PWA with an offline fallback and privacy-safe caching.',
      ]} />,
    },
    {
      id: 'security', kicker: 'Trust', title: 'Security is infrastructure, not a settings page', icon: <ShieldCheck size={20} />,
      body: <div className="grid gap-6 lg:grid-cols-2"><Bullets items={[
        'Supabase Auth with RLS on all tenant tables',
        'Conversation membership required for messages',
        'Role and verification escalation blocked by database policy',
        'Private storage buckets with per-user object paths',
      ]} /><Bullets items={[
        'Invitation tokens expire in 7 days and cannot be reused',
        'Sensitive actions require a reason and are audited',
        'No passwords, tokens or service-role keys in frontend or logs',
        'Moderation is evidence-based with human review, never auto-labelled',
      ]} /></div>,
    },
    {
      id: 'traction', kicker: 'Demo & traction', title: 'Fully demonstrable today with zero credentials', icon: <ChartNoAxesCombined size={20} />,
      body: <div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Projects', projects], ['Services', services], ['Verified members', verified], ['Campuses', data.campuses.length]].map(([l, v]) => <Card key={String(l)} className="p-4 text-center"><div className="font-display text-2xl font-extrabold text-violet">{v}</div><div className="text-[11px] text-muted">{l}</div></Card>)}</div>
        <p className="mt-4 text-sm text-muted">Seven documented demo accounts cover every role, including four `.demo` administrators seeded through an idempotent Supabase Auth script. The production build is deployed on Vercel with route-level verification.</p>
        <div className="mt-4 flex flex-wrap gap-2"><Link to="/login" className="btn-ghost !py-2">Try demo accounts <ArrowRight size={14} /></Link><Link to="/campus/apply" className="btn-ghost !py-2">Campus application</Link></div></div>,
    },
    {
      id: 'roadmap', kicker: 'Business model & roadmap', title: 'Where this goes next', icon: <TrendingUp size={20} />,
      body: <div className="grid gap-6 lg:grid-cols-2"><div><h3 className="font-display font-bold">Future product opportunities</h3><Bullets items={[
        'AI freelancer matching and AI task description generation',
        'Skill verification, certificates and campus reputation scores',
        'Secure payments, escrow and milestone-based payouts',
        'Campus subscriptions, internships and event-based opportunities',
      ]} /></div><div><h3 className="font-display font-bold">Revenue hypotheses</h3><div className="mt-3 space-y-3">{[
        { icon: <Building2 size={16} />, t: 'Campus subscription', d: 'Annual per-institution licensing with branding and analytics.' },
        { icon: <CircleDollarSign size={16} />, t: 'Transaction fee', d: 'Optional fee once payments and escrow launch.' },
        { icon: <MapPin size={16} />, t: 'State & district clusters', d: 'Premium visibility for approved institutions and employers.' },
      ].map((x) => <div key={x.t} className="flex gap-3 rounded-xl border border-app p-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lavender/18 text-violet">{x.icon}</span><div><div className="text-sm font-bold">{x.t}</div><div className="text-xs text-muted">{x.d}</div></div></div>)}</div></div></div>,
    },
    {
      id: 'demand-problem', kicker: 'Demand Intelligence · Problem', title: 'Empty searches are lost intelligence.', icon: <Search size={20} />,
      body: <div className="grid gap-6 lg:grid-cols-2"><div><p className="text-sm leading-relaxed text-muted">When someone searches for an AI Engineer, React Developer or Video Editor and finds nobody, the platform used to show an empty page and learn nothing. That signal is exactly what a marketplace needs to grow.</p><Bullets items={[
        'Which skills the community needs but cannot find',
        'Which departments should update recommendations',
        'Where recruitment and onboarding should focus',
        'Which demand is emerging across states and campuses',
      ]} /></div><Card className="p-5"><div className="text-xs font-bold uppercase tracking-wide text-violet">The shift</div><h3 className="mt-2 font-display text-lg font-bold">From "no results" to a growth signal</h3><p className="mt-2 text-sm text-muted">Every valid zero-result search becomes an actionable, privacy-safe event — never a fabricated statistic or a presumed customer.</p><Badge tone="sage" className="mt-4">No fake demand seeded</Badge></Card></div>,
    },
    {
      id: 'demand-capture', kicker: 'Demand Intelligence · Mechanism', title: 'A search becomes a structured demand signal.', icon: <Layers3 size={20} />,
      body: <div><div className="flex flex-wrap items-center gap-2 text-xs font-semibold">{['Submit search', '0 results', 'Sanitize + redact', 'Normalize', 'Classify', 'Store event'].map((s, i) => <span key={s} className="flex items-center gap-1"><span className="rounded-lg bg-lavender/15 px-2 py-1.5">{s}</span>{i < 5 && <ArrowRight size={12} className="text-violet" />}</span>)}</div>
        <Bullets items={[
          'Only successfully executed, zero-result searches are recorded — never keystrokes or failed requests',
          'Synonyms and cluster lookups map roles deterministically; unknown phrases go to Unclassified',
          '60-second session dedupe; distinct attempts and unique demanders reported separately',
          'No IP addresses, emails, phone numbers or personal identifiers are stored',
        ]} /></div>,
    },
    {
      id: 'demand-dashboards', kicker: 'Demand Intelligence · Product', title: 'Dashboards turn signals into decisions.', icon: <ChartNoAxesCombined size={20} />,
      body: <div><div className="grid gap-6 lg:grid-cols-2"><div><h3 className="font-display font-bold">Platform Owner</h3><p className="mt-1 text-sm text-muted">Global unmet searches, unique demanders, distinct roles, top clusters, state-wise demand, emerging trends and taxonomy control.</p></div><div><h3 className="font-display font-bold">State Admin</h3><p className="mt-1 text-sm text-muted">The same intelligence strictly scoped to one state, with campus breakdowns only where the search was genuinely campus-scoped.</p></div></div><div className="mt-4"><Bullets items={[
        'Role and cluster detail views show sanitized phrases, counts and trends',
        'Unclassified review lets administrators map new roles and add synonyms',
        'Every classification decision is written to the existing audit log',
      ]} /></div></div>,
    },
    {
      id: 'demand-trust', kicker: 'Demand Intelligence · Governance', title: 'Privacy and accuracy are built in.', icon: <ShieldCheck size={20} />,
      body: <div><Bullets items={[
        'RLS allows public zero-result writes but no public reads of demand data',
        'Owner reads all; State Admin reads only their assigned state; cluster writes are Owner-only',
        'Aggregated analytics only — no requester identities, emails or private activity',
        'Search interest is never presented as confirmed customers, projects or bookings',
      ]} /><div className="mt-4 flex flex-wrap gap-2"><Link to="/pitch-script" className="btn-ghost !py-2">Full speaker script</Link><a href="https://github.com/chavansrikar/campus-freelance-hub/blob/main/DEMAND_INTELLIGENCE_PRD.md" target="_blank" rel="noreferrer" className="btn-ghost !py-2">Read the PRD <ArrowRight size={14} /></a></div></div>,
    },
    {
      id: 'team', kicker: 'The team', title: 'Built by a focused product team.', icon: <Users size={20} />,
      body: <div><p className="text-sm text-muted">One team across product, engineering and delivery — keeping the platform coherent rather than a collection of disconnected screens.</p><div className="mt-5 grid gap-3 sm:grid-cols-3">{[
        { name: 'Chavan Srikar', role: 'Team Lead', initials: 'CS' },
        { name: 'Arukala Karthik', role: 'Contributor', initials: 'AK' },
        { name: 'Muddam Jaswanth', role: 'Contributor', initials: 'MJ' },
      ].map((m) => <div key={m.name} className="rounded-2xl border border-app p-5 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet font-display text-lg font-extrabold text-white">{m.initials}</div><h3 className="mt-3 font-display font-bold">{m.name}</h3><p className="mt-1 text-xs text-violet">{m.role}</p></div>)}</div><p className="mt-5 text-xs text-muted">Team credits are also listed at the top of the project README.</p></div>,
    },
    {
      id: 'close', kicker: 'Closing', title: 'Build the freelance layer of every campus.', icon: <Play size={20} />,
      body: <div className="rounded-3xl bg-gradient-to-br from-violet via-[#8a76cc] to-lavender p-8 text-white sm:p-10"><h3 className="font-display text-2xl font-extrabold sm:text-3xl">The opportunity is local, trusted and repeatable.</h3><p className="mt-3 max-w-2xl text-sm text-white/80">One campus proves the model. The state and department hierarchy makes the next campus a configuration exercise, not a rebuild. The result is a defensible network effect: more members → more work → better matching → more campuses.</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/campus/apply" className="btn !bg-white !text-violet">Register your campus <ArrowRight size={15} /></Link><Link to="/impact" className="btn !bg-white/15 text-white hover:!bg-white/25">Impact & opportunity <ArrowRight size={14} /></Link><Link to="/" className="btn border-white/40 text-white hover:bg-white/10">Back to platform</Link></div><p className="mt-6 text-[11px] text-white/60">V1 is a functional demo: no real payments, no simulated transactions, sample data only.</p></div>,
    },
  ]

  const script = pitchScripts.find((s) => s.id === slides[index].id) || pitchScripts[0]

  // Two-minute auto-presenting deck: each slide gets an equal share of 120 s.
  const slideMs = Math.round(120000 / slides.length)

  useEffect(() => {
    if (!presenting || !autoplay) return
    if (index === slides.length - 1) { setAutoplay(false); return }
    const timer = window.setTimeout(() => setIndex((i) => Math.min(slides.length - 1, i + 1)), slideMs)
    return () => window.clearTimeout(timer)
  }, [presenting, autoplay, index, slideMs, slides.length])

  useEffect(() => {
    if (!presenting) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(slides.length - 1, i + 1))
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1))
      if (e.key === 'Escape') setPresenting(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [presenting, slides.length])

  if (presenting) return <div className="fixed inset-0 z-[90] overflow-y-auto bg-[var(--bg)]">
    <div className="sticky top-0 z-10 border-b border-app surface/95 backdrop-blur"><div className="flex items-center justify-between gap-3 px-4 py-3"><div className="flex flex-wrap items-center gap-2"><Presentation size={17} className="text-violet" /><span className="text-sm font-bold">Pitch deck · {slides[index].kicker}</span><Badge tone="gray">{index + 1} / {slides.length}</Badge><Badge tone="lavender">2 min auto-deck</Badge></div><div className="flex shrink-0 items-center gap-2"><button onClick={() => setShowNotes((n) => !n)} className="btn-ghost !py-1.5 !text-xs"><NotebookPen size={14} /> {showNotes ? 'Hide notes' : 'Speaker notes'}</button><button onClick={() => setAutoplay((a) => !a)} className="btn-ghost !py-1.5 !text-xs">{autoplay ? <Pause size={14} /> : <Play size={14} />}{autoplay ? 'Pause' : 'Play'}</button><button onClick={() => setPresenting(false)} className="btn-ghost !py-1.5 !text-xs"><X size={14} /> Exit</button></div></div>
      <div className="h-1 w-full bg-[var(--muted)]/15">{autoplay && <motion.div key={`${index}-${autoplay}`} className="h-full bg-violet" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: slideMs / 1000, ease: 'linear' }} />}</div>
    </div>
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6"><AnimatePresence mode="wait"><motion.div key={index} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}><SlideShell slide={slides[index]} index={index} total={slides.length} compact /></motion.div></AnimatePresence>
      {showNotes && <Card className="mt-5 border-violet/25 p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><NotebookPen size={16} className="text-violet" /><h3 className="font-display font-bold">What to say · Slide {index + 1}</h3><Badge tone="gray">~{script.seconds}s</Badge></div><Button size="sm" variant="ghost" onClick={() => { navigator.clipboard?.writeText(`${script.title}\n${script.lines.map((l) => `• ${l}`).join('\n')}\nTransition: ${script.transition}`); setCopied(true) }}><Copy size={13} /> {copied ? 'Copied' : 'Copy script'}</Button></div>
        <div className="mt-3 space-y-2">{script.lines.map((line) => <p key={line} className="flex gap-2 text-sm leading-relaxed text-muted"><span className="text-violet">•</span>{line}</p>)}</div>
        <p className="mt-3 rounded-xl bg-lavender/10 px-3 py-2 text-xs text-violet"><b>Say next:</b> {script.transition}</p>
        <Link to="/pitch-script" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet">Open full speaker script <ArrowRight size={12} /></Link>
      </Card>}
      <div className="mt-5 flex items-center justify-between gap-3"><Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}><ArrowLeft size={15} /> Previous</Button><div className="flex flex-wrap justify-center gap-1.5">{slides.map((s, i) => <button key={s.id} onClick={() => setIndex(i)} className={`h-2.5 rounded-full transition-all ${i === index ? 'w-7 bg-violet' : 'w-2.5 bg-[var(--muted)]/30'}`} aria-label={`Go to slide ${i + 1}`} />)}</div><Button disabled={index === slides.length - 1} onClick={() => setIndex(index + 1)}>Next <ArrowRight size={15} /></Button></div>
      <p className="mt-3 text-center text-[11px] text-muted">Use ← / → arrow keys to navigate, Esc to exit.</p>
    </div>
  </div>

  return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><Badge tone="lavender"><Presentation size={12} /> Investor & product overview</Badge><h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">The {PLATFORM_NAME} pitch deck.</h1><p className="mt-3 max-w-2xl text-sm text-muted">What we are solving, who we serve, how the product works, why the architecture scales, and where it goes next — in {slides.length} slides. Presentation mode auto-advances through the full story in about two minutes.</p></div><div className="flex flex-wrap gap-2"><Button onClick={() => { setIndex(0); setAutoplay(true); setPresenting(true) }}><Play size={15} /> Present deck</Button><Link to="/pitch-script" className="btn-ghost"><NotebookPen size={15} /> Full speaker script</Link></div></div>
    <div className="sticky top-16 z-20 mt-6 flex gap-2 overflow-x-auto rounded-2xl border border-app surface/95 p-2 backdrop-blur">{slides.map((s, i) => <button key={s.id} onClick={() => document.getElementById(`slide-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${i === index ? 'bg-violet text-white' : 'text-muted hover:bg-lavender/10'}`}>{String(i + 1).padStart(2, '0')} · {s.kicker}</button>)}</div>
    <div className="mt-6 space-y-6">{slides.map((s, i) => <div key={s.id} id={`slide-${s.id}`} className="scroll-mt-32" onMouseEnter={() => setIndex(i)}><SlideShell slide={s} index={i} total={slides.length} /></div>)}</div>
    <Card className="mt-8 p-6 text-center"><h2 className="font-display text-xl font-bold">Want to walk through it live?</h2><p className="mt-1 text-sm text-muted">Use presentation mode, or sign in with a demo account to see each workflow in the product.</p><div className="mt-4 flex flex-wrap justify-center gap-2"><Button onClick={() => { setIndex(0); setAutoplay(true); setPresenting(true) }}><Presentation size={15} /> Start presentation</Button><Link to="/login" className="btn-ghost">Open demo accounts</Link></div></Card>
  </div>
}
