import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X, HelpCircle, ArrowRight, ArrowLeft, Sparkles, Search, GraduationCap,
  BriefcaseBusiness, Users, MessageSquare, ShieldCheck, Download, Check,
} from 'lucide-react'
import { Button } from '../ui'
import { cn } from '../../lib/utils'

const KEY = 'cfh_tour_seen_v1'

type Step = {
  title: string
  kicker: string
  icon: ReactNode
  body: string
  bullets: string[]
  link?: { to: string; label: string }
  visual: ReactNode
}

const MiniCard = ({ label, value }: { label: string; value: string }) => <div className="rounded-lg border border-app bg-[var(--bg)] p-2"><div className="text-[9px] uppercase tracking-wide text-muted">{label}</div><div className="truncate text-xs font-bold">{value}</div></div>

export const guideSteps: Step[] = [
  {
    kicker: 'Welcome', title: 'This is a campus marketplace', icon: <Sparkles size={20} />,
    body: 'Campus Freelance Hub connects students, faculty and alumni through verified college communities. You can discover work, offer services and collaborate — all inside your campus.',
    bullets: ['Independent marketplace, not a college ERP', 'Sample data included — no account needed to browse', 'No real payments or transactions in V1'],
    link: { to: '/impact', label: 'See the impact' },
    visual: <div className="grid grid-cols-2 gap-2"><MiniCard label="Campuses" value="4 approved" /><MiniCard label="Members" value="Verified community" /><MiniCard label="Projects" value="Open briefs" /><MiniCard label="Services" value="Fixed-price packages" /></div>,
  },
  {
    kicker: 'Discover', title: 'Explore the marketplace', icon: <Search size={20} />,
    body: 'From the homepage, open Explore Projects, Find Talent or Browse Services. Search, filter by category and budget, and open any card for the full brief.',
    bullets: ['Search projects, skills or services', 'Filter by category, skill, budget and status', 'Project detail shows owner, skills, deadline and proposals'],
    link: { to: '/projects', label: 'Open projects' },
    visual: <div className="space-y-2"><div className="flex items-center gap-2 rounded-lg border border-app p-2 text-xs"><Search size={13} /> Search projects, skills…</div><div className="grid grid-cols-3 gap-2"><MiniCard label="Web" value="React" /><MiniCard label="AI/ML" value="Python" /><MiniCard label="Design" value="Poster" /></div></div>,
  },
  {
    kicker: 'Join', title: 'Register with your academic identity', icon: <GraduationCap size={20} />,
    body: 'Registration walks you through State → College → Course → Department → Skills. Options come from administrator-managed records, and changing a parent resets the fields below it.',
    bullets: ['Photo, name, email, role and short intro', 'Suggested skills from your department', 'Completing the form does not verify membership'],
    link: { to: '/register', label: 'Open registration' },
    visual: <div className="space-y-1.5">{['Telangana', 'ACE Engineering College', 'B.Tech', 'CSE – AIML'].map((s, i) => <div key={s} className="flex items-center gap-2 rounded-lg bg-lavender/12 px-3 py-1.5 text-xs font-semibold"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-violet text-[9px] text-white">{i + 1}</span>{s}</div>)}</div>,
  },
  {
    kicker: 'For faculty', title: 'Post a Quick Task in minutes', icon: <BriefcaseBusiness size={20} />,
    body: 'Faculty dashboards feature Quick Tasks: pick a template such as PPT, lecture notes, question bank or lab manual, describe the work, set budget and publish.',
    bullets: ['Six ready-made academic templates', 'Tasks flow into the same marketplace', 'Review and accept proposals from verified members'],
    link: { to: '/app/quick-tasks', label: 'See Quick Tasks' },
    visual: <div className="grid grid-cols-2 gap-2">{['PPT', 'Question bank', 'Lab manual', 'Poster'].map((x) => <div key={x} className="rounded-lg border border-app p-2 text-center text-xs font-semibold">{x}</div>)}</div>,
  },
  {
    kicker: 'For freelancers', title: 'Build a profile and apply', icon: <Users size={20} />,
    body: 'Add skills, portfolio items, GitHub/LinkedIn and availability. Submit proposals with a cover message, price and delivery estimate — one proposal per project.',
    bullets: ['Professional profile with completion percentage', 'Services marketplace with fixed-price packages', 'Saved projects and proposal tracking'],
    link: { to: '/app/profile', label: 'Open profile' },
    visual: <div className="grid grid-cols-2 gap-2"><MiniCard label="Profile" value="Skills + portfolio" /><MiniCard label="Proposal" value="Price + timeline" /></div>,
  },
  {
    kicker: 'Collaborate', title: 'Work together end to end', icon: <MessageSquare size={20} />,
    body: 'Once a proposal is accepted, use project messaging, submit deliverables, request revisions and approve completion. Reviews build reputation for the next project.',
    bullets: ['Open → Proposal → Selected → In progress → Completed', 'Project-specific conversations', 'Deliverables and reviews with a visible status tracker'],
    visual: <div className="flex flex-wrap items-center gap-1 text-[10px] font-semibold">{['Open', 'Proposal', 'In progress', 'Submitted', 'Completed'].map((s, i) => <span key={s} className="flex items-center gap-1"><span className="rounded-full bg-lavender/20 px-2 py-1">{s}</span>{i < 4 && <ArrowRight size={10} />}</span>)}</div>,
  },
  {
    kicker: 'Administration', title: 'Four levels of governance', icon: <ShieldCheck size={20} />,
    body: 'Platform Owner → State Admin → Campus Admin → Department/Skills Admin. Each level sees only its own scope, and every sensitive action is recorded in the audit log.',
    bullets: ['Campus applications and secure invitations', 'Courses, departments and skills managed as data', 'State/campus/department isolation enforced by RLS'],
    link: { to: '/admin', label: 'Open admin portal' },
    visual: <div className="flex flex-wrap gap-1 text-[10px] font-semibold">{['Owner', 'State', 'Campus', 'Department'].map((s) => <span key={s} className="rounded-lg border border-app px-2 py-1">{s}</span>)}</div>,
  },
  {
    kicker: 'Take it with you', title: 'Install, present and share', icon: <Download size={20} />,
    body: 'The site is installable as a PWA with an offline fallback. Use the Impact page for a one-page pitch, the Overview deck for a two-minute presentation, and the campus form to onboard institutions.',
    bullets: ['Install from your browser menu when supported', 'Impact → copy pitch or print as PDF', 'Overview → 2-minute auto-presenting deck'],
    link: { to: '/demo-guide', label: 'Open full guide' },
    visual: <div className="grid grid-cols-2 gap-2"><MiniCard label="Impact" value="One-page pitch" /><MiniCard label="Overview" value="11-slide deck" /></div>,
  },
]

export function useTour() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const openTour = () => { setStep(0); setOpen(true) }
  const close = () => { setOpen(false); localStorage.setItem(KEY, 'true') }
  useEffect(() => {
    if (localStorage.getItem(KEY)) return
    const timer = window.setTimeout(() => { if (window.location.pathname === '/') openTour() }, 900)
    return () => window.clearTimeout(timer)
  }, [])
  return { open, step, setStep, openTour, close }
}

export default function DemoGuide() {
  const { open, step, setStep, openTour, close } = useTour()
  const s = guideSteps[step]
  return <>
    <button onClick={openTour} className="fixed bottom-20 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-violet text-white shadow-lift transition hover:scale-105 lg:bottom-5 lg:right-6" style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }} aria-label="Open demo guide" title="How to use this demo"><HelpCircle size={22} /></button>
    <AnimatePresence>{open && <motion.div className="fixed inset-0 z-[95] flex items-end justify-center bg-charcoal/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={close}>
      <motion.div className="surface modal-sheet w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-app p-6 shadow-lift sm:rounded-3xl sm:p-8" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet text-white">{s.icon}</span><div><div className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet">Demo guide · {s.kicker}</div><h2 className="font-display text-xl font-extrabold">{s.title}</h2></div></div><button onClick={close} className="rounded-lg p-2 text-muted hover:bg-[var(--muted)]/10" aria-label="Skip tour"><X size={18} /></button></div>
        <p className="mt-5 text-sm leading-relaxed text-muted">{s.body}</p>
        <div className="mt-4 space-y-1.5">{s.bullets.map((b) => <div key={b} className="flex items-start gap-2 text-sm"><Check size={15} className="mt-0.5 shrink-0 text-emerald-500" />{b}</div>)}</div>
        <div className="mt-5 rounded-2xl border border-app bg-[var(--bg)] p-4">{s.visual}</div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><button onClick={close} className="text-xs font-semibold text-muted underline hover:text-[var(--text)]">Skip — I know how to use it</button><div className="flex items-center gap-2"><Button variant="ghost" size="sm" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={14} /> Back</Button><span className="text-xs text-muted">{step + 1} / {guideSteps.length}</span>{step < guideSteps.length - 1 ? <Button size="sm" onClick={() => setStep(step + 1)}>Next <ArrowRight size={14} /></Button> : <Button size="sm" onClick={close}>Finish <Check size={14} /></Button>}</div></div>
        <div className="mt-4 flex flex-wrap gap-1.5">{guideSteps.map((x, i) => <button key={x.kicker} onClick={() => setStep(i)} className={cn('h-2 rounded-full transition-all', i === step ? 'w-7 bg-violet' : 'w-2.5 bg-[var(--muted)]/30')} aria-label={`Guide step ${i + 1}`} />)}</div>
        {s.link && <Link to={s.link.to} onClick={close} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet">{s.link.label} <ArrowRight size={12} /></Link>}
      </motion.div>
    </motion.div>}</AnimatePresence>
  </>
}
