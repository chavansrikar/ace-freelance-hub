import { Link, useNavigate } from 'react-router-dom'
import { Bookmark, CalendarDays, Clock, MapPin, Sparkles, TrendingUp, Users, Briefcase, BriefcaseBusiness, CheckCircle2, ArrowUpRight, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Project, Service, User } from '../../types'
import { useApp } from '../../context/AppContext'
import { cn, daysUntil, formatCurrency, timeAgo } from '../../lib/utils'
import { Avatar, Badge, Card, Progress, Rating } from '../ui'

export function StatCard({ icon, label, value, sub, tone = 'lavender' }: { icon: ReactNode; label: string; value: string | number; sub?: string; tone?: 'lavender' | 'sage' | 'blush' }) {
  const tones = { lavender: 'bg-lavender/18 text-violet', sage: 'bg-sage text-[#3f6b52]', blush: 'bg-blush text-[#9a5c73]' }
  return <Card className="p-5"><div className="flex items-start justify-between gap-3"><div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', tones[tone])}>{icon}</div>{sub && <span className="text-[11px] font-medium text-muted">{sub}</span>}</div><div className="mt-4 font-display text-2xl font-bold">{value}</div><div className="mt-1 text-xs font-medium text-muted">{label}</div></Card>
}

export function ProjectCard({ project, compact = false }: { project: Project; compact?: boolean }) {
  const { getUser, data, toggleSaved, currentUser } = useApp()
  const owner = getUser(project.ownerId)
  const proposalCount = data.proposals.filter((p) => p.projectId === project.id).length
  const saved = currentUser && data.savedProjects.some((s) => s.userId === currentUser.id && s.projectId === project.id)
  const deadline = daysUntil(project.deadline)
  return (
    <Card className="group relative flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={project.isQuickTask ? 'blush' : 'lavender'}>{project.isQuickTask ? <><Sparkles size={11} /> Quick Task</> : project.category}</Badge>
        </div>
        {currentUser && <button onClick={() => toggleSaved(project.id)} className={cn('rounded-lg p-1.5 transition hover:bg-lavender/15', saved ? 'text-violet' : 'text-muted')} aria-label="Save project"><Bookmark size={17} className={saved ? 'fill-violet' : ''} /></button>}
      </div>
      <Link to={`/projects/${project.id}`} className="mt-3 font-display text-base font-bold leading-snug transition group-hover:text-violet">{project.title}</Link>
      {!compact && <p className="mt-2 line-clamp-2 text-sm text-muted">{project.description}</p>}
      <div className="mt-4 flex flex-wrap gap-1.5">{project.skills.slice(0, 4).map((s) => <span key={s} className="rounded-lg bg-[var(--muted)]/8 px-2 py-1 text-[11px] font-medium text-muted">{s}</span>)}</div>
      <div className="mt-auto pt-5">
        <div className="mb-3 flex items-center gap-3 text-xs text-muted"><span className="inline-flex items-center gap-1"><Clock size={13} /> {deadline}d left</span><span className="inline-flex items-center gap-1"><Users size={13} /> {proposalCount} proposals</span></div>
        <div className="flex items-center justify-between border-t border-app pt-3">
          <div className="flex items-center gap-2"><Avatar name={owner?.fullName || 'Member'} src={owner?.avatar} size={28} /><span className="text-xs font-medium">{owner?.fullName || 'Member'}</span></div>
          <div className="text-right"><div className="font-display font-bold text-violet">{formatCurrency(project.budget)}</div><div className="text-[10px] text-muted">{timeAgo(project.publishedAt)}</div></div>
        </div>
      </div>
    </Card>
  )
}

export function ServiceCard({ service }: { service: Service }) {
  const { getUser, data } = useApp()
  const freelancer = getUser(service.freelancerId)
  const reviewCount = data.reviews.filter((r) => r.revieweeId === service.freelancerId).length
  return (
    <Card className="group overflow-hidden transition hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-lift">
      <Link to={`/freelancers/${service.freelancerId}`} className="relative flex h-36 items-center justify-center overflow-hidden" style={{ background: `linear-gradient(135deg, ${service.coverColor}, ${service.coverColor}99)` }}>
        <div className="absolute inset-0 grid-pattern opacity-40" />
        <span className="relative font-display text-2xl font-extrabold tracking-tight text-white/90">{service.title.split(' ').slice(0, 2).join(' ')}</span>
      </Link>
      <div className="p-5">
        <Badge tone="sage">{service.category}</Badge>
        <Link to={`/freelancers/${service.freelancerId}`} className="mt-3 block font-display text-base font-bold leading-snug transition group-hover:text-violet">{service.title}</Link>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{service.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{service.skills.slice(0, 3).map((s) => <span key={s} className="rounded-lg bg-[var(--muted)]/8 px-2 py-1 text-[11px] text-muted">{s}</span>)}</div>
        <div className="mt-4 flex items-center justify-between border-t border-app pt-3">
          <div className="flex items-center gap-2"><Avatar name={freelancer?.fullName || 'Member'} src={freelancer?.avatar} size={28} /><div><div className="text-xs font-semibold">{freelancer?.fullName || 'Member'}</div><Rating value={freelancer?.rating || 0} count={reviewCount} size={11} /></div></div>
          <div className="text-right"><div className="font-display font-bold text-violet">{formatCurrency(service.price)}</div><div className="text-[10px] text-muted">{service.deliveryDays}d delivery</div></div>
        </div>
      </div>
    </Card>
  )
}

export function FreelancerCard({ user }: { user: User }) {
  const { data, startConversation, currentUser } = useApp()
  const navigate = useNavigate()
  const completed = data.projects.filter((p) => p.status === 'completed' && p.selectedProposalId && data.proposals.some((pr) => pr.id === p.selectedProposalId && pr.freelancerId === user.id)).length || user.completedProjects
  return (
    <Card className="flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-lift">
      <div className="flex items-start gap-3">
        <Avatar name={user.fullName} src={user.avatar} size={52} />
        <div className="min-w-0 flex-1"><Link to={`/freelancers/${user.id}`} className="font-display font-bold hover:text-violet">{user.fullName}</Link><div className="text-xs text-muted">{user.designation || user.department}</div><div className="mt-1"><Rating value={user.rating} count={user.reviewsCount} /></div></div>
        <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', user.availability === 'available' ? 'bg-emerald-500' : user.availability === 'busy' ? 'bg-amber-400' : 'bg-[var(--muted)]/40')} title={user.availability} />
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-muted">{user.bio || 'Campus member ready to collaborate.'}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">{user.skills.slice(0, 4).map((s) => <span key={s} className="rounded-lg bg-lavender/12 px-2 py-1 text-[11px] font-medium text-violet">{s}</span>)}</div>
      <div className="mt-4 flex items-center justify-between border-t border-app pt-3 text-xs text-muted"><span className="inline-flex items-center gap-1"><CheckCircle2 size={13} className="text-emerald-500" /> {completed} projects</span><span className="inline-flex items-center gap-1"><MapPin size={13} /> {user.department}</span></div>
      <button onClick={() => { if (!currentUser) return navigate('/login'); startConversation(user.id) }} className="btn-soft mt-4 w-full !py-2">{currentUser ? 'Invite to collaborate' : 'Sign in to collaborate'} <ArrowUpRight size={14} /></button>
    </Card>
  )
}

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-violet">{eyebrow && <span>{eyebrow}</span>}{eyebrow && <span className="h-px w-8 bg-violet/40" />}</div><h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>{subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}</div>{actions && <div className="flex flex-wrap gap-2">{actions}</div>}</div>
}

export function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return <div className="flex items-start gap-3 py-2.5"><span className="mt-0.5 text-violet">{icon}</span><div><div className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</div><div className="mt-0.5 text-sm font-medium">{value}</div></div></div>
}

export function MiniStat({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return <div className="flex items-center gap-3 rounded-xl border border-app p-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lavender/15 text-violet">{icon}</span><div><div className="font-display text-lg font-bold leading-none">{value}</div><div className="mt-1 text-[11px] text-muted">{label}</div></div></div>
}

export function TrendBadge({ value }: { value: string }) {
  return <Badge tone="sage"><TrendingUp size={11} /> {value}</Badge>
}

/** Fills the lower dashboard area with useful next steps and campus pulse. */
export function WorkspaceExtras() {
  const { currentUser, data } = useApp()
  if (!currentUser) return null
  const isAdmin = ['super_admin', 'state_admin', 'campus_admin', 'department_admin'].includes(currentUser.role)
  const campusIds = currentUser.role === 'super_admin' ? data.campuses.map((c) => c.id)
    : currentUser.role === 'state_admin' ? data.campuses.filter((c) => c.stateId === currentUser.stateId).map((c) => c.id)
    : [currentUser.campusId]
  const openProjects = data.projects.filter((p) => campusIds.includes(p.campusId) && p.status === 'open').length
  const activeTalent = data.users.filter((u) => campusIds.includes(u.campusId) && u.verification === 'verified' && ['student', 'alumni'].includes(u.role)).length
  const newMembers = data.users.filter((u) => campusIds.includes(u.campusId) && Date.now() - new Date(u.joinedAt).getTime() < 14 * 86400000).length
  const hasActivity = data.proposals.some((p) => p.freelancerId === currentUser.id) || data.projects.some((p) => p.ownerId === currentUser.id)
  const checklist = isAdmin ? [
    { label: 'State structure configured', done: data.states.length > 0 },
    { label: 'Approved campuses', done: data.campuses.some((c) => c.status === 'active') },
    { label: 'Skill library populated', done: data.skills.length > 0 },
    { label: 'Audit trail active', done: data.adminAuditLogs.length > 0 },
    { label: 'Applications reviewed', done: data.campusApplications.some((a) => a.reviewedBy) },
  ] : [
    { label: 'Profile photograph', done: !!currentUser.avatar },
    { label: 'Skills added', done: currentUser.skills.length > 0 },
    { label: 'Portfolio item', done: currentUser.portfolio.length > 0 },
    { label: 'Campus verification', done: currentUser.verification === 'verified' },
    { label: 'First project or proposal', done: hasActivity },
  ]
  const done = checklist.filter((c) => c.done).length
  const links = isAdmin ? [
    { to: '/admin/profile-audit', label: 'Audit profiles', icon: <Users size={16} /> },
    { to: '/admin/invitations', label: 'Invitations', icon: <ShieldCheck size={16} /> },
    { to: '/admin/audit', label: 'Audit log', icon: <Bookmark size={16} /> },
    { to: '/overview', label: 'Pitch deck', icon: <Sparkles size={16} /> },
  ] : [
    { to: '/app/projects', label: 'Find work', icon: <BriefcaseBusiness size={16} /> },
    { to: '/app/freelancers', label: 'Find talent', icon: <Users size={16} /> },
    { to: '/app/post-service', label: 'Offer a service', icon: <Sparkles size={16} /> },
    { to: '/overview', label: 'Platform overview', icon: <Bookmark size={16} /> },
  ]
  return <section className="mt-8 rounded-3xl border border-app bg-gradient-to-br from-lavender/10 via-blush/10 to-sage/10 p-5 sm:p-6">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><span className="text-xs font-bold uppercase tracking-[0.18em] text-violet">Keep moving</span><h2 className="font-display text-lg font-bold">Your next steps</h2></div><Badge tone="sage">{done}/{checklist.length} complete</Badge></div>
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="p-4"><div className="text-sm font-bold">Quick links</div><div className="mt-3 grid grid-cols-2 gap-2">{links.map((l) => <Link key={l.to} to={l.to} className="flex items-center gap-2 rounded-xl border border-app px-3 py-2.5 text-xs font-semibold transition hover:border-violet/40 hover:text-violet"><span className="text-violet">{l.icon}</span>{l.label}</Link>)}</div></Card>
      <Card className="p-4"><div className="text-sm font-bold">Getting started</div><div className="mt-3 space-y-2">{checklist.map((c) => <div key={c.label} className="flex items-center gap-2 text-xs"><span className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${c.done ? 'bg-emerald-500 text-white' : 'border border-app'}`}>{c.done ? '✓' : ''}</span><span className={c.done ? 'text-muted line-through' : 'font-medium'}>{c.label}</span></div>)}</div><Progress value={(done / checklist.length) * 100} className="mt-3 h-1.5" /></Card>
      <Card className="p-4"><div className="text-sm font-bold">{isAdmin ? 'Platform pulse' : 'Campus pulse'}</div><div className="mt-3 grid grid-cols-3 gap-2 text-center">{[['Open work', openProjects], ['Verified talent', activeTalent], ['New members', newMembers]].map(([l, v]) => <div key={String(l)} className="rounded-xl bg-[var(--muted)]/8 p-3"><div className="font-display text-xl font-bold text-violet">{v}</div><div className="text-[10px] text-muted">{l}</div></div>)}</div><p className="mt-3 text-[11px] text-muted">{isAdmin ? 'Across your administrative scope.' : 'Live sample data from your campus community.'}</p></Card>
    </div>
  </section>
}

export function ProjectStatusTracker({ status }: { status: Project['status'] }) {
  const steps = ['Open', 'Proposal', 'In progress', 'Submitted', 'Completed']
  const idx = { open: 0, proposal_received: 1, in_progress: 2, submitted: 3, revision_requested: 3, completed: 4, cancelled: 0 }[status]
  return <div className="flex items-center gap-1">{steps.map((s, i) => <div key={s} className="flex flex-1 items-center gap-1"><div className={cn('h-1.5 flex-1 rounded-full', i <= idx ? 'bg-violet' : 'bg-[var(--muted)]/15')} /><span className={cn('hidden text-[9px] sm:block', i === idx ? 'font-bold text-violet' : 'text-muted')}>{s}</span></div>)}</div>
}
