import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sparkles, TrendingUp, Users, GraduationCap, Building2, Network, Check, X,
  ArrowRight, Printer, Copy, ShieldCheck, BriefcaseBusiness, Zap, Globe2,
  CircleDollarSign, Target, Rocket, Layers3,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Badge, Button, Card, SectionHeading } from '../../components/ui'
import { PageHeader } from '../../components/shared'

const comparison = [
  { dimension: 'Trust boundary', cfh: 'Verified campus + academic identity', global: 'Open marketplace, identity varies' },
  { dimension: 'Who can hire', cfh: 'Faculty, alumni, verified students', global: 'Anyone with a payment method' },
  { dimension: 'Academic tasks', cfh: 'Quick Tasks for PPTs, notes, labs, posters', global: 'Generic categories only' },
  { dimension: 'Skill discovery', cfh: 'Course → department recommended skills', global: 'Self-declared tags' },
  { dimension: 'Governance', cfh: 'Owner → State → Campus → Department', global: 'Platform support only' },
  { dimension: 'Payments in V1', cfh: 'Not included — display-only budgets', global: 'Escrow and payouts core' },
  { dimension: 'Best fit', cfh: 'In-campus trusted work ecosystem', global: 'Global open freelance market' },
]

const flywheel = [
  { n: '01', t: 'Onboard a campus', d: 'Institution applies, State Admin approves, branding and academic structure are configured.', icon: <Building2 size={18} /> },
  { n: '02', t: 'Classify every member', d: 'State → College → Course → Department → Skills creates structured, searchable identity.', icon: <GraduationCap size={18} /> },
  { n: '03', t: 'Publish real work', d: 'Faculty Quick Tasks, student projects and alumni briefs enter a trusted local marketplace.', icon: <BriefcaseBusiness size={18} /> },
  { n: '04', t: 'Match and hire', d: 'Recommended skills and reputation power faster shortlisting than open platforms.', icon: <Zap size={18} /> },
  { n: '05', t: 'Deliver and review', d: 'Messaging, milestones of work, approvals and reviews build reputation that travels.', icon: <ShieldCheck size={18} /> },
  { n: '06', t: 'Attract the next campus', d: 'Visible outcomes make onboarding the next college a configuration exercise, not a rebuild.', icon: <Network size={18} /> },
]

const thesis = [
  { icon: <Target size={18} />, t: 'Local trust beats open scale', d: 'A student is far more likely to be hired by a known faculty member or alumni when identity, department and verification are built in.' },
  { icon: <Layers3 size={18} />, t: 'One primitive, many opportunity types', d: 'Projects, services, Quick Tasks, internships and event work all reuse the same proposal → delivery → review flow.' },
  { icon: <Globe2 size={18} />, t: 'Replicable by configuration', d: 'Courses, departments, skills and branding are data. The next campus does not need new code.' },
  { icon: <CircleDollarSign size={18} />, t: 'Monetisation follows liquidity', d: 'Campus subscriptions first; transaction fees only after escrow, compliance and real payment rails.' },
]

function Stat({ value, label }: { value: string | number; label: string }) {
  return <div className="rounded-xl border border-app p-4 text-center"><div className="font-display text-2xl font-extrabold text-violet">{value}</div><div className="text-[11px] text-muted">{label}</div></div>
}

export default function Impact() {
  const { data } = useApp()
  const [copied, setCopied] = useState(false)
  const campuses = data.campuses.filter((c) => c.status === 'active').length
  const members = data.users.filter((u) => u.verification === 'verified').length
  const projects = data.projects.filter((p) => p.status === 'open').length
  const skills = data.skills.length

  const summary = `Campus Freelance Hub turns every college into its own trusted freelance economy. Students, faculty and alumni are classified by State → College → Course → Department → Skills, so work is discovered and hired within a verified campus boundary. Unlike Upwork or Fiverr, trust is institutional, academic tasks have dedicated templates, and four administrative levels keep each campus independent. One campus proves the model; the next campus is configuration, not code.`

  return <div className="print-sheet mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <div className="no-print"><PageHeader eyebrow="Impact & opportunity" title="Why an in-campus marketplace works" subtitle="The product case, the competitive contrast and the rollout thesis — in one shareable page." actions={<div className="flex flex-wrap gap-2"><Button variant="ghost" onClick={() => window.print()}><Printer size={15} /> Print / save PDF</Button><Button onClick={() => { navigator.clipboard?.writeText(summary); setCopied(true) }}><Copy size={15} /> {copied ? 'Copied' : 'Copy pitch'}</Button></div>} /></div>

    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet via-[#8a76cc] to-lavender p-8 text-white sm:p-12">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="relative grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
        <div>
          <Badge tone="lavender" className="!bg-white/15 !text-white"><Rocket size={12} /> The thesis</Badge>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold leading-tight sm:text-5xl">Every campus can be its own freelance economy.</h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/85 sm:text-base">Upwork and Fiverr proved that freelance work can be discovered online. Campus Freelance Hub proves that the strongest marketplace is the one your college already trusts — where identity, academic structure and reputation are known before a proposal is sent.</p>
          <div className="mt-6 flex flex-wrap gap-2"><Link to="/campus/apply" className="btn !bg-white !text-violet hover:!bg-ivory">Register your campus <ArrowRight size={15} /></Link><Link to="/overview" className="btn border-white/40 text-white hover:bg-white/10">Full pitch deck</Link></div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Active campuses', campuses], ['Verified members', members], ['Open projects', projects], ['Managed skills', skills]].map(([l, v]) => <div key={String(l)} className="rounded-xl bg-white/15 p-4"><div className="font-display text-2xl font-extrabold">{v}</div><div className="text-[10px] text-white/70">{l}</div></div>)}</div>
          <p className="mt-4 text-[11px] text-white/60">Figures are from the functional demo dataset, not live production traction.</p>
        </div>
        <div className="relative hidden lg:block"><div className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white font-display text-2xl font-extrabold text-violet">C</div><div className="mt-2 text-center text-xs font-bold">Campus Freelance Hub</div><div className="mt-6 space-y-2">{['State', 'College / Campus', 'Course', 'Department / Branch', 'Skills → Projects'].map((n, i) => <div key={n} className="flex items-center gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold">{i + 1}</span><div className="flex-1 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold">{n}</div></div>)}</div></div><div className="mt-3 text-center text-[11px] text-white/60">One classification chain, every opportunity</div></div>
      </div>
    </section>

    <section className="mt-10"><SectionHeading eyebrow="Competitive contrast" title="Where we differ from Upwork & Fiverr" subtitle="We borrow the discovery UX, not the open-marketplace trust model." />
      <Card className="overflow-x-auto"><table className="w-full min-w-[680px] text-sm"><thead className="border-b border-app text-left text-xs uppercase tracking-wide text-muted"><tr><th className="p-4">Dimension</th><th>Campus Freelance Hub</th><th>Global marketplaces</th></tr></thead><tbody>{comparison.map((r) => <tr key={r.dimension} className="border-b border-app last:border-0"><td className="p-4 font-semibold">{r.dimension}</td><td className="text-emerald-700"><span className="inline-flex items-center gap-1.5"><Check size={14} /> {r.cfh}</span></td><td className="text-muted"><span className="inline-flex items-center gap-1.5"><X size={14} /> {r.global}</span></td></tr>)}</tbody></table></Card>
    </section>

    <section className="mt-10"><SectionHeading eyebrow="How placement happens" title="The campus placement flywheel" subtitle="Six repeatable steps that turn a college into an active marketplace." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{flywheel.map((s) => <motion.div key={s.n} whileHover={{ y: -3 }} className="card p-5"><div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/18 text-violet">{s.icon}</span><span className="font-display text-xl font-extrabold text-violet/25">{s.n}</span></div><h3 className="mt-4 font-display font-bold">{s.t}</h3><p className="mt-1 text-sm text-muted">{s.d}</p></motion.div>)}</div>
    </section>

    <section className="mt-10"><SectionHeading eyebrow="Why it scales" title="Four reasons this works in every college" subtitle="The same structure applies from a single department to a nationwide network." />
      <div className="grid gap-3 sm:grid-cols-2">{thesis.map((t) => <Card key={t.t} className="flex gap-3 p-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-[#3f6b52]">{t.icon}</span><div><h3 className="font-display font-bold">{t.t}</h3><p className="mt-1 text-sm text-muted">{t.d}</p></div></Card>)}</div>
    </section>

    <section className="mt-10 grid gap-6 lg:grid-cols-2">
      <Card className="p-6"><h2 className="font-display text-xl font-bold">The efficiency gain</h2><div className="mt-4 space-y-3">{[
        ['Finding a skill', 'Ask the whole campus → search classified skills'],
        ['Trust check', 'Ask around → verification + reviews + governance'],
        ['Academic tasks', 'Do it yourself → Quick Task template in 2 minutes'],
        ['Hiring', 'DM strangers → shortlist ranked, known members'],
      ].map(([a, b]) => <div key={a} className="flex flex-wrap items-center gap-2 rounded-xl border border-app p-3 text-sm"><span className="text-muted line-through">{a}</span><ArrowRight size={14} className="text-violet" /><span className="font-semibold">{b}</span></div>)}</div></Card>
      <Card className="p-6"><h2 className="font-display text-xl font-bold">Rollout math (illustrative)</h2><p className="mt-1 text-xs text-muted">A model to apply per institution — not a claim of live results.</p><div className="mt-4 space-y-2">{[
        ['1 campus', '≈ 5,000 students + faculty + alumni'],
        ['10% active', '≈ 500 marketplace participants'],
        ['5% monthly work', '≈ 25 projects + tasks per month'],
        ['100 campuses', '≈ 2,500 projects per month, locally trusted'],
      ].map(([a, b]) => <div key={a} className="flex items-center justify-between rounded-xl bg-[var(--muted)]/8 px-3 py-2.5 text-sm"><span className="text-muted">{a}</span><b className="text-violet">{b}</b></div>)}</div><p className="mt-4 text-[11px] text-muted">Adjust inputs per institution; the structure is what scales.</p></Card>
    </section>

    <section className="mt-10"><SectionHeading eyebrow="One-page pitch template" title="Your pitch skeleton, ready to reuse" subtitle="Copy the summary above, print this page, or present the full deck — the structure stays the same." />
      <Card className="overflow-hidden"><div className="grid md:grid-cols-2"><div className="border-b border-app p-6 md:border-b-0 md:border-r"><span className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">Problem</span><h3 className="mt-2 font-display text-lg font-bold">Campus talent is invisible, unverified and underused.</h3><p className="mt-2 text-sm text-muted">Work is found through scattered groups and personal DMs. Faculty repeat academic tasks themselves. Alumni cannot discover vetted student talent.</p></div>
        <div className="p-6"><span className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">Solution</span><h3 className="mt-2 font-display text-lg font-bold">A trusted marketplace inside the campus boundary.</h3><p className="mt-2 text-sm text-muted">Projects, services and Quick Tasks with academic classification, four-level governance, proposals, messaging, reviews and an append-only audit trail.</p></div>
        <div className="border-t border-app p-6 md:border-t-0"><span className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">Why now</span><h3 className="mt-2 font-display text-lg font-bold">Verification and local trust are the missing layer.</h3><p className="mt-2 text-sm text-muted">Global platforms solved discovery, not institutional trust. A campus-scoped product can win where identity and reputation already exist.</p></div>
        <div className="border-t border-app p-6"><span className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">Business model</span><h3 className="mt-2 font-display text-lg font-bold">Subscriptions first, transactions later.</h3><p className="mt-2 text-sm text-muted">Annual campus licensing with branding and analytics. Add escrow and transaction fees only after compliance, payments and liquidity are ready.</p></div></div></Card>
    </section>

    <section className="no-print mt-10 overflow-hidden rounded-3xl border border-violet/20 bg-lavender/10 p-8 sm:p-10"><div className="flex flex-wrap items-center justify-between gap-6"><div className="max-w-2xl"><Badge tone="sage"><Building2 size={11} /> Bring your campus</Badge><h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">See the impact on your own college.</h2><p className="mt-2 text-sm text-muted">Submit an institution proposal, review the public campus page pattern, or walk through the full pitch deck.</p><div className="mt-5 flex flex-wrap gap-2"><Link to="/campus/apply" className="btn-primary">Register your campus <ArrowRight size={15} /></Link><Link to="/overview" className="btn-ghost">Open pitch deck</Link></div></div><div className="grid grid-cols-2 gap-2">{['Approved campuses only', 'Isolated campus data', 'Admin-controlled onboarding', 'No fake transactions'].map((x) => <div key={x} className="flex items-center gap-2 rounded-xl surface border border-app p-3 text-xs font-semibold"><Check size={13} className="text-emerald-500" /> {x}</div>)}</div></div></section>

    <div className="print-only mt-8 text-center text-xs text-muted">Campus Freelance Hub · Impact & Opportunity · camusfreelancehub / campus freelancing marketplace</div>
  </div>
}
