import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, ArrowRight, Sparkles, ShieldCheck, Users, BriefcaseBusiness, Star,
  Presentation, Code2, Palette, ChartColumn, FileText, Clapperboard, GraduationCap,
  Zap, CheckCircle2, Play, Building2,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Avatar, Badge, Button, Card, Rating, SectionHeading } from '../../components/ui'
import { ProjectCard, ServiceCard } from '../../components/shared'
import { formatCurrency } from '../../lib/utils'
import { PRIMARY_CAMPUS_ID } from '../../data/seed'
import { HomePageExtra } from './V11'

const categories = [
  { name: 'Presentations', icon: <Presentation size={20} />, tone: 'bg-blush text-[#9a5c73]' },
  { name: 'Web & Software', icon: <Code2 size={20} />, tone: 'bg-lavender/25 text-violet' },
  { name: 'Design & Branding', icon: <Palette size={20} />, tone: 'bg-sage text-[#3f6b52]' },
  { name: 'Data & Excel', icon: <ChartColumn size={20} />, tone: 'bg-amber-100 text-amber-700' },
  { name: 'Documentation', icon: <FileText size={20} />, tone: 'bg-blush text-[#9a5c73]' },
  { name: 'Video & Media', icon: <Clapperboard size={20} />, tone: 'bg-lavender/25 text-violet' },
]

export default function Landing() {
  const { data, currentUser } = useApp()
  const navigate = useNavigate()
  const campusId = currentUser?.campusId || PRIMARY_CAMPUS_ID
  const featuredProjects = data.projects.filter((p) => p.campusId === campusId && p.status === 'open').slice(0, 3)
  const featuredServices = data.services.filter((s) => s.campusId === campusId).slice(0, 3)
  const topTalent = data.users.filter((u) => u.campusId === campusId && (u.role === 'student' || u.role === 'alumni')).slice(0, 4)

  return <div>
    {/* Hero */}
    <section className="gradient-hero relative overflow-hidden border-b border-app">
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-50" />
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/20 surface px-4 py-2 text-xs font-semibold text-violet shadow-soft"><Sparkles size={14} /> Now live for Northbridge campus <ArrowRight size={13} /></motion.div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">Real work.<br /><span className="text-violet">Real campus.</span> Real growth.</motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">The trusted marketplace where students, faculty and alumni find talent, publish projects and collaborate — all within your own college community.</motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl surface p-2 shadow-lift">
            <div className="flex flex-1 items-center gap-2 px-3"><Search size={18} className="text-muted" /><input className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted" placeholder="Try “PowerPoint”, “React”, “lab manual”…" onKeyDown={(e) => e.key === 'Enter' && navigate('/projects')} /></div>
            <Button onClick={() => navigate('/projects')} className="!px-5">Explore <ArrowRight size={15} /></Button>
          </motion.div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted"><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Verified campus members</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> No platform fees in V1</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Isolated campus spaces</span></div>
        </div>
        <div className="relative mx-auto mt-14 max-w-5xl">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-r from-lavender/20 via-blush/30 to-sage/30 blur-2xl" />
          <Card className="overflow-hidden p-3 shadow-lift">
            <div className="flex items-center justify-between border-b border-app px-3 py-2.5"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300" /><span className="ml-3 text-[11px] font-medium text-muted">campusfreelance.hub / northbridge / projects</span></div><Badge tone="sage">Live demo</Badge></div>
            <div className="grid gap-3 bg-[var(--bg)] p-4 sm:grid-cols-3">
              {featuredProjects.map((p) => <div key={p.id} className="surface rounded-xl border border-app p-4"><div className="flex items-center justify-between"><Badge tone="blush">{p.isQuickTask ? 'Quick Task' : p.category}</Badge><span className="text-[10px] text-muted">{p.skills[0]}</span></div><div className="mt-3 line-clamp-2 text-sm font-bold">{p.title}</div><div className="mt-4 flex items-center justify-between text-xs"><span className="text-muted">{data.proposals.filter((pr) => pr.projectId === p.id).length} proposals</span><span className="font-bold text-violet">{formatCurrency(p.budget)}</span></div></div>)}
            </div>
          </Card>
        </div>
      </div>
    </section>

    {/* Stats */}
    <section className="border-b border-app surface"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4">
      {[
        { v: `${data.users.length}+`, l: 'Campus members' },
        { v: `${data.projects.length}+`, l: 'Live opportunities' },
        { v: `${data.services.length}+`, l: 'Services offered' },
        { v: '3', l: 'Connected campuses' },
      ].map((s) => <div key={s.l} className="text-center"><div className="font-display text-3xl font-extrabold text-violet">{s.v}</div><div className="mt-1 text-xs font-medium text-muted">{s.l}</div></div>)}
    </div></section>

    {/* Categories */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="Explore by category" title="Find exactly what you need" subtitle="From a last-minute slide deck to a full-stack build — the campus has someone who can help." action={<Link to="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">View all projects <ArrowRight size={15} /></Link>} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{categories.map((c) => <Link key={c.name} to={`/projects?category=${encodeURIComponent(c.name)}`} className="card p-5 transition hover:-translate-y-1 hover:border-violet/30 hover:shadow-lift"><span className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${c.tone}`}>{c.icon}</span><div className="text-sm font-bold">{c.name}</div><div className="mt-1 text-xs text-muted">Explore →</div></Link>)}</div>
    </section>

    {/* How it works */}
    <section className="border-y border-app bg-blush/25"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="How it works" title="From brief to delivery, simply" subtitle="A workflow designed around how campuses actually work." />
      <div className="grid gap-5 md:grid-cols-3">{[
        { n: '01', icon: <BriefcaseBusiness size={22} />, t: 'Post or discover', d: 'Publish a project in minutes or browse what the campus is working on. Faculty get dedicated Quick Task templates.' },
        { n: '02', icon: <Users size={22} />, t: 'Collaborate safely', d: 'Review proposals inside your campus, shortlist talent and chat in a project-specific conversation.' },
        { n: '03', icon: <CheckCircle2 size={22} />, t: 'Deliver & grow', d: 'Track status, submit deliverables, request revisions and close the loop with a review that builds reputation.' },
      ].map((s) => <Card key={s.n} className="relative overflow-hidden p-6"><span className="absolute right-4 top-2 font-display text-6xl font-extrabold text-violet/8">{s.n}</span><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-lavender/20 text-violet">{s.icon}</div><h3 className="font-display text-lg font-bold">{s.t}</h3><p className="mt-2 text-sm text-muted">{s.d}</p></Card>)}</div>
    </div></section>

    {/* Featured projects */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="Open right now" title="Opportunities on your campus" subtitle="Real briefs posted by real faculty, students and alumni — ready for you to apply." action={<Link to="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">See all <ArrowRight size={15} /></Link>} /><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{featuredProjects.map((p) => <ProjectCard key={p.id} project={p} />)}</div></section>

    {/* Quick tasks spotlight */}
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20"><div className="overflow-hidden rounded-3xl bg-charcoal p-8 text-white sm:p-12"><div className="grid items-center gap-10 lg:grid-cols-2"><div><Badge tone="lavender" className="!bg-white/10 !text-lavender"><Zap size={12} /> Signature feature</Badge><h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">Faculty Quick Tasks</h2><p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65">Faculty have limited time. Pick a template, add your requirements, set a budget and publish in under two minutes. The right campus freelancers find you.</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/app/quick-tasks" className="btn-primary !bg-lavender !text-charcoal hover:!bg-white">Post a quick task <ArrowRight size={15} /></Link><Link to="/how-it-works" className="btn border-white/20 text-white hover:bg-white/10">See how it works</Link></div></div>
      <div className="grid gap-3 sm:grid-cols-2">{['PowerPoint Presentation', 'Question Bank', 'Lab Manual', 'Research Poster'].map((t, i) => <div key={t} className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="mb-3 flex items-center justify-between"><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${i % 2 ? 'bg-sage/20 text-sage' : 'bg-lavender/20 text-lavender'}`}>{[<Presentation size={17} />, <FileText size={17} />, <GraduationCap size={17} />, <Palette size={17} />][i]}</span><Badge tone="gray" className="!bg-white/10 !text-white/60">Template</Badge></div><div className="text-sm font-bold">{t}</div><div className="mt-1 text-xs text-white/50">Ready to post in 2 min</div></div>)}</div>
    </div></div></section>

    {/* Talent */}
    <section className="border-y border-app surface"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="Meet the talent" title="People behind the work" subtitle="Verified students, faculty and alumni from your own campus." action={<Link to="/freelancers" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">Browse all <ArrowRight size={15} /></Link>} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{topTalent.map((u) => <Card key={u.id} className="p-5 text-center"><div className="flex justify-center"><Avatar name={u.fullName} src={u.avatar} size={64} /></div><div className="mt-4 font-display font-bold">{u.fullName}</div><div className="text-xs text-muted">{u.designation || u.department}</div><div className="mt-2 flex justify-center"><Rating value={u.rating} count={u.reviewsCount} /></div><div className="mt-3 flex flex-wrap justify-center gap-1">{u.skills.slice(0, 3).map((s) => <span key={s} className="rounded-md bg-lavender/12 px-2 py-0.5 text-[10px] text-violet">{s}</span>)}</div></Card>)}</div></div></section>

    {/* Services */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="Services" title="Ready-made help, on demand" subtitle="Clear packages, fixed prices and delivery timelines from campus freelancers." action={<Link to="/services" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">Browse services <ArrowRight size={15} /></Link>} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featuredServices.map((s) => <ServiceCard key={s.id} service={s} />)}</div></section>

    <HomePageExtra />

    {/* Trust + CTA */}
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24"><div className="grid gap-4 md:grid-cols-3">{[
      { icon: <ShieldCheck size={20} />, t: 'Campus-only trust', d: 'Verification rules and isolated data keep every campus space secure.' },
      { icon: <Star size={20} />, t: 'Reputation that lasts', d: 'Reviews and completed work build a record that matters beyond campus.' },
      { icon: <Building2 size={20} />, t: 'Built to scale', d: 'One platform, many campuses — each with its own brand and settings.' },
    ].map((f) => <div key={f.t} className="flex gap-3 rounded-2xl border border-app p-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lavender/18 text-violet">{f.icon}</span><div><div className="text-sm font-bold">{f.t}</div><div className="mt-1 text-xs text-muted">{f.d}</div></div></div>)}</div>
    <div className="mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-violet via-[#8a76cc] to-lavender p-10 text-center text-white sm:p-16"><Play size={22} className="mx-auto mb-4 opacity-70" /><h2 className="font-display text-3xl font-extrabold sm:text-4xl">Your campus is waiting.</h2><p className="mx-auto mt-3 max-w-xl text-sm text-white/80">Join as a student, faculty member or alumni — and start collaborating on work that matters.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/register" className="btn !bg-white !text-violet hover:!bg-ivory">Create your account <ArrowRight size={15} /></Link><Link to="/login" className="btn border-white/40 text-white hover:bg-white/10">I already have an account</Link></div></div>
    </section>
  </div>
}
