import { Link } from 'react-router-dom'
import { ArrowRight, Play, Sparkles, GraduationCap, BriefcaseBusiness } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { PageHeader } from '../../components/shared'
import { guideSteps } from '../../components/shared/DemoGuide'

export default function DemoGuidePage() {
  return <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <PageHeader eyebrow="Demo guide" title="How to use Campus Freelance Hub" subtitle="A complete visual walkthrough. Already comfortable? Jump straight to the marketplace or use the tour button on any page." actions={<div className="flex flex-wrap gap-2"><Link to="/projects" className="btn-primary !py-2">Skip — explore projects <ArrowRight size={15} /></Link><Link to="/overview" className="btn-ghost !py-2"><Play size={15} /> Watch the pitch</Link></div>} />
    <div className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-app bg-lavender/10 p-4 text-sm"><Badge tone="lavender"><Sparkles size={11} /> First time here?</Badge><span className="text-muted">Start with step 1, or use the floating <b>?</b> button on any page to reopen the interactive tour.</span></div>
    <div className="grid gap-4 md:grid-cols-2">{guideSteps.map((s, i) => <Card key={s.kicker} className="flex flex-col p-5"><div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet text-white">{s.icon}</span><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet">Step {String(i + 1).padStart(2, '0')} · {s.kicker}</div><h2 className="font-display text-lg font-bold">{s.title}</h2></div></div>
      <p className="mt-3 text-sm text-muted">{s.body}</p>
      <div className="mt-3 space-y-1.5">{s.bullets.map((b) => <div key={b} className="text-xs text-muted">• {b}</div>)}</div>
      <div className="mt-4 rounded-xl border border-app bg-[var(--bg)] p-3">{s.visual}</div>
      {s.link && <Link to={s.link.to} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet">{s.link.label} <ArrowRight size={12} /></Link>}
    </Card>)}</div>
    <Card className="mt-8 p-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-display text-xl font-bold">Demo accounts</h2><p className="mt-1 text-sm text-muted">Password <b>demo1234</b> for all local accounts. The login page has one-click fill buttons.</p></div><div className="flex flex-wrap gap-2">{['student@campus.dev', 'faculty@campus.dev', 'owner@campusfreelancehub.demo'].map((e) => <Badge key={e} tone="gray">{e}</Badge>)}</div></div><div className="mt-4 flex flex-wrap gap-2"><Link to="/login" className="btn-primary !py-2"><GraduationCap size={15} /> Sign in</Link><Link to="/register" className="btn-ghost !py-2"><BriefcaseBusiness size={15} /> Create an account</Link><Link to="/impact" className="btn-ghost !py-2">See the impact</Link></div></Card>
  </div>
}
