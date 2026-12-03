import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, Sparkles, BriefcaseBusiness, Files, FolderOpen, Star, MessageSquare,
  Bell, CheckCircle2, AlertCircle, UserRound, Plus, TrendingUp, Clock, Users,
  GraduationCap, Bookmark, CircleDollarSign,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Avatar, Badge, Button, Card, EmptyState, Progress, StatusPill } from '../../components/ui'
import { MiniStat, PageHeader, ProjectCard, StatCard, WorkspaceExtras } from '../../components/shared'
import { formatCurrency, timeAgo } from '../../lib/utils'

function WelcomeBanner() {
  const { currentUser, currentCampus } = useApp()
  const location = useLocation()
  const requiresVerification = (location.state as { requiresVerification?: boolean } | null)?.requiresVerification
  const welcome = (location.state as { welcome?: boolean } | null)?.welcome
  const firstName = currentUser?.fullName.split(' ')[0]
  return <Card className="relative mb-6 overflow-hidden border-0 bg-gradient-to-r from-[#7965C1] to-[#A99BEA] p-7 text-white">
    <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
    <div className="relative flex flex-wrap items-center justify-between gap-4">
      <div><div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">{welcome ? 'Welcome to your campus' : 'Your workspace'}</div><h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">Hello, {firstName} 👋</h1><p className="mt-2 max-w-xl text-sm text-white/80">Here is what is happening across {currentCampus?.name || 'your campus'} today.</p></div>
      <Link to="/app/profile" className="hidden sm:block"><Avatar name={currentUser?.fullName || 'User'} src={currentUser?.avatar} size={64} className="!ring-white/40" /></Link>
    </div>
    {currentUser?.verification === 'pending' && <div className="relative mt-5 flex items-start gap-2 rounded-xl bg-white/15 p-3 text-xs"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span><b>Verification pending.</b> Your account is under campus review. You can explore the marketplace, but posting and applying become available once verified. {requiresVerification && 'We notified your campus administrator.'}</span></div>}
    {currentUser?.verification === 'rejected' && <div className="relative mt-5 flex items-start gap-2 rounded-xl bg-rose-500/30 p-3 text-xs"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span><b>Verification needs attention.</b> Please contact your campus administrator with the correct details.</span></div>}
  </Card>
}

function ProfileCompletion() {
  const { currentUser } = useApp()
  const p = currentUser?.profileCompletion || 0
  return <Card className="p-5"><div className="flex items-start justify-between"><div><div className="text-sm font-bold">Profile strength</div><div className="mt-1 text-xs text-muted">A complete profile builds trust with clients.</div></div><span className="font-display text-xl font-extrabold text-violet">{p}%</span></div><Progress value={p} className="mt-4" /><Link to="/app/edit-profile" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet">Complete your profile <ArrowRight size={13} /></Link></Card>
}

function RecentMessages() {
  const { currentUser, data } = useApp()
  const conversations = data.conversations.filter((c) => currentUser && c.memberIds.includes(currentUser.id)).slice(0, 3)
  return <Card className="p-5"><div className="mb-4 flex items-center justify-between"><h3 className="font-display font-bold">Recent conversations</h3><Link to="/app/messages" className="text-xs font-semibold text-violet">Open inbox</Link></div>{conversations.length ? <div className="space-y-3">{conversations.map((c) => {
    const last = [...data.messages].filter((m) => m.conversationId === c.id).pop()
    return <Link key={c.id} to="/app/messages" className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-lavender/8"><Avatar name={c.title} size={34} /><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{c.title}</div><div className="truncate text-xs text-muted">{last?.body || 'Start the conversation'}</div></div>{last && <span className="text-[10px] text-muted">{timeAgo(last.sentAt)}</span>}</Link>
  })}</div> : <p className="py-6 text-center text-sm text-muted">No conversations yet.</p>}</Card>
}

function RecentNotifications() {
  const { currentUser, data } = useApp()
  const notes = data.notifications.filter((n) => n.userId === currentUser?.id).slice(0, 4)
  return <Card className="p-5"><div className="mb-4 flex items-center justify-between"><h3 className="font-display font-bold">Notifications</h3><Link to="/app/notifications" className="text-xs font-semibold text-violet">View all</Link></div>{notes.length ? <div className="space-y-3">{notes.map((n) => <div key={n.id} className="flex gap-3"><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-[var(--muted)]/30' : 'bg-violet'}`} /><div><div className="text-sm font-medium">{n.title}</div><div className="text-xs text-muted">{n.body}</div><div className="mt-0.5 text-[10px] text-muted">{timeAgo(n.createdAt)}</div></div></div>)}</div> : <p className="py-6 text-center text-sm text-muted">Nothing new.</p>}</Card>
}

function StudentDashboard() {
  const { currentUser, data } = useApp()
  const campusId = currentUser!.campusId
  const myProposals = data.proposals.filter((p) => p.freelancerId === currentUser!.id)
  const myServices = data.services.filter((s) => s.freelancerId === currentUser!.id)
  const active = data.projects.filter((p) => p.selectedProposalId && data.proposals.some((pr) => pr.id === p.selectedProposalId && pr.freelancerId === currentUser!.id) && p.status !== 'completed')
  const recommended = data.projects.filter((p) => p.campusId === campusId && p.status === 'open' && !myProposals.some((pr) => pr.projectId === p.id)).slice(0, 3)
  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard icon={<Files size={19} />} label="Proposals sent" value={myProposals.length} tone="lavender" /><StatCard icon={<BriefcaseBusiness size={19} />} label="Active projects" value={active.length} tone="sage" /><StatCard icon={<Sparkles size={19} />} label="My services" value={myServices.length} tone="blush" /><StatCard icon={<Star size={19} />} label="Rating" value={currentUser!.rating ? currentUser!.rating.toFixed(1) : '—'} sub={`${currentUser!.reviewsCount} reviews`} /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2"><div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-bold">Recommended for you</h2><Link to="/app/projects" className="text-xs font-semibold text-violet">Browse all <ArrowRight size={13} /></Link></div><div className="grid gap-4 sm:grid-cols-2">{recommended.map((p) => <ProjectCard key={p.id} project={p} compact />)}</div></div><div className="space-y-6"><ProfileCompletion /><Card className="p-5"><div className="flex items-start justify-between"><div><div className="text-sm font-bold">Earnings</div><div className="mt-1 text-xs text-muted">No transaction records in V1.</div></div><CircleDollarSign size={20} className="text-muted" /></div><div className="mt-4 font-display text-2xl font-bold text-muted">—</div><p className="mt-2 text-[11px] text-muted">Payments are out of scope for V1. No simulated transactions are shown.</p></Card></div></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2"><RecentMessages /><RecentNotifications /></div>
  </>
}

function FacultyDashboard() {
  const { currentUser, data } = useApp()
  const mine = data.projects.filter((p) => p.ownerId === currentUser!.id)
  const received = data.proposals.filter((pr) => mine.some((p) => p.id === pr.projectId))
  const navigate = useNavigate()
  return <>
    <Card className="mb-6 overflow-hidden border-violet/25 bg-lavender/10 p-6"><div className="flex flex-wrap items-center justify-between gap-5"><div className="flex items-start gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet text-white"><Sparkles size={22} /></span><div><h2 className="font-display text-xl font-extrabold">Need help with a repetitive academic task?</h2><p className="mt-1 max-w-xl text-sm text-muted">Post a PowerPoint, question bank, lab manual or poster in under two minutes using a ready-made template.</p></div></div><Button onClick={() => navigate('/app/quick-tasks')}>Quick Post Task <ArrowRight size={15} /></Button></div></Card>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard icon={<BriefcaseBusiness size={19} />} label="My projects" value={mine.length} /><StatCard icon={<Files size={19} />} label="Proposals received" value={received.length} tone="sage" /><StatCard icon={<Clock size={19} />} label="In progress" value={mine.filter((p) => p.status === 'in_progress').length} tone="blush" /><StatCard icon={<CheckCircle2 size={19} />} label="Completed" value={mine.filter((p) => p.status === 'completed').length} /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2"><Card className="p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-lg font-bold">My posted projects</h2><Link to="/app/my-projects" className="text-xs font-semibold text-violet">Manage all <ArrowRight size={13} /></Link></div>{mine.length ? <div className="space-y-2">{mine.map((p) => <Link key={p.id} to={`/projects/${p.id}`} className="flex items-center gap-3 rounded-xl border border-app p-3 transition hover:border-violet/40"><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.title}</div><div className="mt-1 flex items-center gap-2"><StatusPill status={p.status} /><span className="text-[11px] text-muted">{data.proposals.filter((pr) => pr.projectId === p.id).length} proposals</span></div></div><span className="font-display font-bold text-violet">{formatCurrency(p.budget)}</span></Link>)}</div> : <EmptyState icon={<BriefcaseBusiness size={22} />} title="No projects yet" description="Publish your first project or use a Quick Task template." action={<Button onClick={() => navigate('/app/quick-tasks')}><Plus size={15} /> Post a task</Button>} />}</Card></div><div className="space-y-6"><ProfileCompletion /><RecentMessages /></div></div>
  </>
}

function AlumniDashboard() {
  const { currentUser, data } = useApp()
  const myServices = data.services.filter((s) => s.freelancerId === currentUser!.id)
  const myProposals = data.proposals.filter((p) => p.freelancerId === currentUser!.id)
  const myProjects = data.projects.filter((p) => p.ownerId === currentUser!.id)
  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard icon={<Sparkles size={19} />} label="Services offered" value={myServices.length} /><StatCard icon={<BriefcaseBusiness size={19} />} label="Projects posted" value={myProjects.length} tone="sage" /><StatCard icon={<Users size={19} />} label="Proposals sent" value={myProposals.length} tone="blush" /><StatCard icon={<GraduationCap size={19} />} label="Mentoring" value={data.projects.filter((p) => p.skills.includes('Mentoring')).length} /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-3"><div className="lg:col-span-2"><Card className="p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-lg font-bold">Student opportunities</h2><Link to="/app/projects" className="text-xs font-semibold text-violet">Explore <ArrowRight size={13} /></Link></div><div className="grid gap-3 sm:grid-cols-2">{data.projects.filter((p) => p.campusId === currentUser!.campusId && p.status === 'open').slice(0, 4).map((p) => <div key={p.id} className="rounded-xl border border-app p-3"><Link to={`/projects/${p.id}`} className="line-clamp-2 text-sm font-semibold hover:text-violet">{p.title}</Link><div className="mt-2 flex items-center justify-between text-xs"><span className="text-muted">{p.skills[0]}</span><span className="font-bold text-violet">{formatCurrency(p.budget)}</span></div></div>)}</div></Card></div><div className="space-y-6"><ProfileCompletion /><RecentMessages /></div></div>
  </>
}

function AdminDashboard() {
  const { currentUser, data } = useApp()
  const isSuper = currentUser?.role === 'super_admin'
  const isState = currentUser?.role === 'state_admin'
  const visibleCampuses = isSuper ? data.campuses : isState ? data.campuses.filter((c) => c.stateId === currentUser!.stateId) : data.campuses.filter((c) => c.id === currentUser!.campusId)
  const ids = visibleCampuses.map((c) => c.id)
  const users = data.users.filter((u) => ids.includes(u.campusId))
  const projects = data.projects.filter((p) => ids.includes(p.campusId))
  const pending = users.filter((u) => u.verification === 'pending')
  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard icon={<Users size={19} />} label={isSuper ? 'Total members' : 'Campus members'} value={users.length} /><StatCard icon={<GraduationCap size={19} />} label="Students" value={users.filter((u) => u.role === 'student').length} tone="sage" /><StatCard icon={<BriefcaseBusiness size={19} />} label="Projects" value={projects.length} tone="blush" /><StatCard icon={<AlertCircle size={19} />} label="Pending verification" value={pending.length} /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-3"><Card className="p-5 lg:col-span-2"><h2 className="font-display text-lg font-bold">Recent activity</h2><div className="mt-4 space-y-3">{data.activityLogs.filter((l) => ids.includes(l.campusId)).slice(0, 6).map((l) => <div key={l.id} className="flex items-start gap-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet" /><div><div className="text-sm font-medium">{l.action}</div><div className="text-xs text-muted">{l.detail}</div><div className="text-[10px] text-muted">{timeAgo(l.createdAt)}</div></div></div>)}</div></Card><Card className="p-5"><h2 className="font-display text-lg font-bold">Role breakdown</h2><div className="mt-5 space-y-4">{(['student', 'faculty', 'alumni', 'campus_admin'] as const).map((r) => <div key={r}><div className="flex justify-between text-xs"><span className="capitalize text-muted">{r.replace('_', ' ')}</span><b>{users.filter((u) => u.role === r).length}</b></div><Progress value={(users.filter((u) => u.role === r).length / Math.max(1, users.length)) * 100} className="mt-2 h-1.5" /></div>)}</div><Link to="/admin/users" className="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-violet">Manage members <ArrowRight size={13} /></Link></Card></div>
  </>
}

export default function Dashboard() {
  const { currentUser } = useApp()
  if (!currentUser) return null
  const role = currentUser.role
  const isAdmin = ['super_admin', 'campus_admin', 'state_admin', 'department_admin'].includes(role)
  const quickActions = role === 'faculty'
    ? [{ to: '/app/quick-tasks', label: 'Quick Post Task', icon: <Sparkles size={18} /> }, { to: '/app/post-project', label: 'Post a project', icon: <Plus size={18} /> }, { to: '/app/freelancers', label: 'Find talent', icon: <Users size={18} /> }]
    : role === 'alumni'
      ? [{ to: '/app/post-project', label: 'Post a project', icon: <Plus size={18} /> }, { to: '/app/post-service', label: 'Offer a service', icon: <Sparkles size={18} /> }, { to: '/app/profile', label: 'My profile', icon: <UserRound size={18} /> }]
      : [{ to: '/app/projects', label: 'Find work', icon: <BriefcaseBusiness size={18} /> }, { to: '/app/post-service', label: 'Offer a service', icon: <Sparkles size={18} /> }, { to: '/app/my-proposals', label: 'My proposals', icon: <Files size={18} /> }]
  return <div className="animate-fade-up">
    {isAdmin ? <><PageHeader eyebrow="Administration" title={role === 'super_admin' ? 'Platform overview' : role === 'state_admin' ? 'State overview' : role === 'department_admin' ? 'Department overview' : 'Campus overview'} subtitle="Operational snapshot across your scope." actions={<Link to="/admin" className="btn-primary !py-2"><ArrowRight size={15} /> Open admin portal</Link>} /></> : <PageHeader eyebrow="Dashboard" title="Overview" subtitle="Your campus workspace at a glance." actions={<div className="hidden gap-2 sm:flex">{quickActions.map((a) => <Link key={a.to} to={a.to} className="btn-ghost !py-2">{a.icon}<span className="hidden md:inline">{a.label}</span></Link>)}</div>} />}
    {!isAdmin && <WelcomeBanner />}
    {isAdmin ? <AdminDashboard /> : role === 'faculty' ? <FacultyDashboard /> : role === 'alumni' ? <AlumniDashboard /> : <StudentDashboard />}
    {!isAdmin && <div className="mt-6 flex flex-wrap gap-2 sm:hidden">{quickActions.map((a) => <Link key={a.to} to={a.to} className="btn-ghost !py-2">{a.icon}{a.label}</Link>)}</div>}
    <WorkspaceExtras />
  </div>
}
