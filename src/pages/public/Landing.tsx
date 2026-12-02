import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, ArrowRight, Sparkles, ShieldCheck, Users, BriefcaseBusiness, Star,
  Presentation, Code2, Palette, Clapperboard, PenLine, ChartNoAxesCombined,
  FileText, GraduationCap, CheckCircle2, Building2, BookOpen, ListChecks,
  FlaskConical, Image as ImageIcon, Upload, Zap, MapPin,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Avatar, Badge, Button, Card, Rating, SectionHeading } from '../../components/ui'
import { ProjectCard } from '../../components/shared'
import { formatCurrency } from '../../lib/utils'

const categories = [
  { name: 'Web Development', icon: <Code2 size={20} /> },
  { name: 'AI & Machine Learning', icon: <Sparkles size={20} /> },
  { name: 'Graphic Design', icon: <Palette size={20} /> },
  { name: 'Video Editing', icon: <Clapperboard size={20} /> },
  { name: 'PPT & Presentation Design', icon: <Presentation size={20} /> },
  { name: 'Content Writing', icon: <PenLine size={20} /> },
  { name: 'Data Analytics', icon: <ChartNoAxesCombined size={20} /> },
  { name: 'Documentation', icon: <FileText size={20} /> },
]

const quickTasks = [
  { label: 'PPT preparation', icon: <Presentation size={18} /> },
  { label: 'Lecture notes', icon: <BookOpen size={18} /> },
  { label: 'Question banks', icon: <ListChecks size={18} /> },
  { label: 'Lab documentation', icon: <FlaskConical size={18} /> },
  { label: 'Educational posters', icon: <ImageIcon size={18} /> },
  { label: 'Research assistance', icon: <ChartNoAxesCombined size={18} /> },
]

const steps = [
  { n: '01', title: 'Join your campus', text: 'Register with your academic identity so clients know exactly who they are working with.', icon: <GraduationCap size={20} /> },
  { n: '02', title: 'Discover opportunities', text: 'Browse open projects, services and talent from approved campuses.', icon: <Search size={20} /> },
  { n: '03', title: 'Connect with freelancers', text: 'Compare proposals, shortlist candidates and chat in project-specific conversations.', icon: <Users size={20} /> },
  { n: '04', title: 'Complete projects', text: 'Track delivery, submit work, request revisions and build your reputation.', icon: <CheckCircle2 size={20} /> },
]

export default function Landing() {
  const { data, currentUser } = useApp()
  const navigate = useNavigate()
  const activeCampuses = data.campuses.filter((c) => c.status === 'active')
  const activeIds = activeCampuses.map((c) => c.id)
  const publicProjects = data.projects.filter((p) => activeIds.includes(p.campusId) && p.status === 'open').slice(0, 6)
  const talent = data.users.filter((u) => activeIds.includes(u.campusId) && u.verification === 'verified' && ['student', 'alumni'].includes(u.role)).slice(0, 4)
  const featuredServices = data.services.filter((s) => activeIds.includes(s.campusId) && s.status === 'active').slice(0, 3)
  const postProject = () => navigate(currentUser ? '/app/post-project' : '/login', { state: { from: '/app/post-project' } })
  const exploreFreelancers = () => navigate('/freelancers')

  return <div>
    {/* Navigation is provided by PublicLayout. Hero */}
    <section className="gradient-hero relative overflow-hidden border-b border-app">
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-50" />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/20 surface px-4 py-2 text-xs font-semibold text-violet shadow-soft"><Sparkles size={14} /> An independent marketplace for campus talent</motion.div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">Turn Your Campus Skills<br />Into <span className="text-violet">Real Opportunities.</span></motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">Find talented freelancers, discover projects, and collaborate with your college community in one professional marketplace.</motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl surface p-2 shadow-lift">
            <Search size={18} className="ml-3 text-violet" />
            <input className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted" placeholder="Search projects, skills, or services..." onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/projects?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`) }} />
            <Button onClick={() => navigate('/projects')} className="!px-5">Search <ArrowRight size={15} /></Button>
          </motion.div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3"><Button onClick={exploreFreelancers}>Explore Freelancers <ArrowRight size={15} /></Button><Button variant="ghost" onClick={postProject}><BriefcaseBusiness size={15} /> Post a Project</Button></div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted"><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Approved campus communities</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Free to join in V1</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> No fake payments or simulated transactions</span></div>
        </div>
        <div className="relative mx-auto mt-14 max-w-5xl">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-r from-lavender/20 via-blush/30 to-sage/30 blur-2xl" />
          <Card className="overflow-hidden p-3 shadow-lift">
            <div className="flex items-center justify-between border-b border-app px-3 py-2.5"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300" /><span className="ml-3 text-[11px] font-medium text-muted">campusfreelance.hub / marketplace / discover</span></div><Badge tone="sage">Public marketplace</Badge></div>
            <div className="grid gap-3 bg-[var(--bg)] p-4 sm:grid-cols-3">{publicProjects.slice(0, 3).map((p) => { const owner = data.users.find((u) => u.id === p.ownerId); return <div key={p.id} className="surface rounded-xl border border-app p-4"><div className="flex items-center justify-between"><Badge tone="blush">{p.isQuickTask ? 'Quick Task' : p.category}</Badge><span className="text-[10px] text-muted">{p.skills[0]}</span></div><div className="mt-3 line-clamp-2 text-sm font-bold">{p.title}</div><div className="mt-4 flex items-center justify-between text-xs"><span className="text-muted">{owner?.role?.replace('_', ' ') || 'Member'}</span><span className="font-bold text-violet">{formatCurrency(p.budget)}</span></div></div> })}</div>
          </Card>
        </div>
      </div>
    </section>

    {/* Identity strip */}
    <section className="border-b border-app surface"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6">
      <div className="max-w-2xl"><span className="text-xs font-bold uppercase tracking-[0.2em] text-violet">Campus Freelance Hub</span><h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">Your Skills. Your Campus. Your Opportunities.</h2><p className="mt-2 max-w-3xl text-base text-muted">Discover freelance opportunities, showcase your talent, and connect with students, faculty, and alumni through your campus community.</p></div>
      <div className="flex flex-wrap gap-3"><Link to="/register" className="btn-primary">Join Your Campus <ArrowRight size={15} /></Link><Link to="/projects" className="btn-ghost">Explore Projects</Link></div>
    </div></section>

    {/* Categories */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="Explore by category" title="What can you do today?" subtitle="From a presentation deck to a full-stack build, find work that fits your skills." action={<Link to="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">View all projects <ArrowRight size={15} /></Link>} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{categories.map((c) => <Link key={c.name} to={`/projects?category=${encodeURIComponent(c.name)}`} className="card p-5 transition hover:-translate-y-1 hover:border-violet/30 hover:shadow-lift"><span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/18 text-violet">{c.icon}</span><div className="text-sm font-bold">{c.name}</div><div className="mt-1 text-xs text-muted">Explore →</div></Link>)}</div>
    </section>

    {/* Featured freelancers */}
    <section className="border-y border-app bg-blush/25"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="Featured talent" title="Meet freelancers from your community" subtitle="Verified students and alumni with real skills, portfolios and campus affiliations." action={<Link to="/freelancers" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">Find talent <ArrowRight size={15} /></Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{talent.map((u) => <Card key={u.id} className="flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-lift"><div className="flex items-start gap-3"><Avatar name={u.fullName} src={u.avatar} size={52} /><div className="min-w-0 flex-1"><div className="font-display font-bold">{u.fullName}</div><div className="inline-flex items-center gap-1 text-[11px] text-muted"><MapPin size={11} /> {data.campuses.find((c) => c.id === u.campusId)?.name}</div><div className="mt-1 text-xs text-muted">{data.departments.find((d) => d.id === u.departmentId)?.name || u.department}</div></div></div><div className="mt-1"><Rating value={u.rating} count={u.reviewsCount} /></div><p className="mt-3 line-clamp-2 flex-1 text-sm text-muted">{u.intro || u.bio || 'Campus freelancer ready to collaborate.'}</p><div className="mt-3 flex flex-wrap gap-1">{u.skills.slice(0, 3).map((s) => <span key={s} className="chip">{s}</span>)}</div><div className="mt-4 flex items-center justify-between border-t border-app pt-3">{u.portfolio[0]?.link ? <a href={u.portfolio[0].link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-violet">Portfolio <ArrowRight size={12} /></a> : <span className="text-[11px] text-muted">Portfolio on request</span>}<Link to={`/freelancers/${u.id}`} className="text-xs font-semibold text-violet">View Profile →</Link></div></Card>)}</div>
    </div></section>

    {/* Latest projects */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="Latest projects" title="Open opportunities right now" subtitle="Real briefs from approved campuses — visible to everyone, open to verified members." action={<Link to="/projects" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">See all projects <ArrowRight size={15} /></Link>} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{publicProjects.map((p) => { const owner = data.users.find((u) => u.id === p.ownerId); return <Card key={p.id} className="group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-lift"><div className="flex items-center justify-between"><Badge tone={p.isQuickTask ? 'blush' : 'lavender'}>{p.isQuickTask ? <><Zap size={11} /> Quick Task</> : p.category}</Badge><span className="text-[10px] text-muted">{new Date(p.publishedAt).toLocaleDateString('en-IN')}</span></div><Link to={`/projects/${p.id}`} className="mt-3 font-display text-base font-bold leading-snug hover:text-violet">{p.title}</Link><p className="mt-2 line-clamp-2 text-sm text-muted">{p.description}</p><div className="mt-3 flex flex-wrap gap-1">{p.skills.slice(0, 3).map((s) => <span key={s} className="rounded-lg bg-[var(--muted)]/8 px-2 py-1 text-[11px] text-muted">{s}</span>)}</div><div className="mt-4 flex items-center justify-between border-t border-app pt-3 text-xs"><span className="inline-flex items-center gap-1 text-muted"><Building2 size={12} /> {data.campuses.find((c) => c.id === p.campusId)?.name}</span><span className="font-display font-bold text-violet">{formatCurrency(p.budget)}</span></div><div className="mt-2 flex items-center justify-between"><span className="text-[11px] text-muted">Owner: <span className="font-semibold capitalize">{owner?.role?.replace('_', ' ') || 'Member'}</span></span><Link to={`/projects/${p.id}`} className="text-xs font-semibold text-violet">View Details →</Link></div></Card> })}</div>
    </section>

    {/* How it works */}
    <section className="border-y border-app surface"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><SectionHeading eyebrow="How it works" title="From signup to delivery" subtitle="A clear workflow built around how campus collaboration actually happens." /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{steps.map((s) => <Card key={s.n} className="p-6"><div className="flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/18 text-violet">{s.icon}</span><span className="font-display text-2xl font-extrabold text-violet/25">{s.n}</span></div><h3 className="mt-5 font-display font-bold">{s.title}</h3><p className="mt-2 text-sm text-muted">{s.text}</p></Card>)}</div></div></section>

    {/* Faculty Quick Tasks */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"><div className="overflow-hidden rounded-3xl bg-charcoal p-8 text-white sm:p-12"><div className="grid items-center gap-10 lg:grid-cols-2"><div><Badge tone="lavender" className="!bg-white/10 !text-lavender"><Zap size={12} /> Signature feature</Badge><h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">Faculty Quick Tasks</h2><p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65">Academic preparation should not take all evening. Pick a template, add requirements and publish in under two minutes — the right campus freelancers will find you.</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/app/quick-tasks" className="btn-primary !bg-lavender !text-charcoal hover:!bg-white">Post a quick task <ArrowRight size={15} /></Link><Link to="/how-it-works" className="btn border-white/20 text-white hover:bg-white/10">See how it works</Link></div></div>
      <div className="grid gap-3 sm:grid-cols-2">{quickTasks.map((t) => <div key={t.label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lavender/20 text-lavender">{t.icon}</span><span className="text-sm font-semibold">{t.label}</span></div>)}</div>
    </div></div></section>

    {/* Campus onboarding */}
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20"><div className="overflow-hidden rounded-3xl border border-violet/20 bg-lavender/10 p-8 sm:p-12"><div className="flex flex-wrap items-center justify-between gap-8"><div className="max-w-2xl"><Badge tone="sage"><Building2 size={11} /> Campus onboarding</Badge><h2 className="mt-4 font-display text-3xl font-extrabold">Bring Your Campus to Campus Freelance Hub.</h2><p className="mt-3 text-sm text-muted">Is your college interested in joining our freelancing ecosystem? Submit your institution proposal and connect your campus community.</p><Link to="/campus/apply" className="btn-primary mt-6"><Upload size={15} /> Register Your Campus</Link></div><div className="grid grid-cols-2 gap-3">{activeCampuses.slice(0, 4).map((c) => <Link key={c.id} to={`/campus/${c.slug}`} className="flex items-center gap-2 rounded-xl surface border border-app p-3 text-xs font-semibold hover:border-violet/40"><span className="h-2 w-2 rounded-full" style={{ background: c.logoColor }} />{c.name}</Link>)}</div></div></div></section>

    {/* Trust + final CTA */}
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24"><div className="grid gap-4 md:grid-cols-3">{[
      { icon: <ShieldCheck size={20} />, t: 'Approved campus spaces', d: 'Only approved, active campuses publish public profiles and marketplace listings.' },
      { icon: <Star size={20} />, t: 'Reputation that travels', d: 'Reviews, deliverables and completed projects build a record you can show anywhere.' },
      { icon: <Building2 size={20} />, t: 'Built for many campuses', d: 'Each institution keeps its own identity, academic structure and administration.' },
    ].map((f) => <div key={f.t} className="flex gap-3 rounded-2xl border border-app p-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lavender/18 text-violet">{f.icon}</span><div><div className="text-sm font-bold">{f.t}</div><div className="mt-1 text-xs text-muted">{f.d}</div></div></div>)}</div>
    <div className="mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-violet via-[#8a76cc] to-lavender p-10 text-center text-white sm:p-16"><h2 className="font-display text-3xl font-extrabold sm:text-4xl">Your next opportunity starts here.</h2><p className="mx-auto mt-3 max-w-xl text-sm text-white/80">Join as a student, faculty member or alumni — and start working with your own campus community.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/register" className="btn !bg-white !text-violet hover:!bg-ivory">Join Your Campus <ArrowRight size={15} /></Link><Link to="/projects" className="btn border-white/40 text-white hover:bg-white/10">Explore Projects</Link></div></div>
    </section>
  </div>
}
