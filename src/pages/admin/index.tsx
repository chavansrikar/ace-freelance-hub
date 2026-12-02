import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, ShieldCheck, BriefcaseBusiness, Sparkles, SlidersHorizontal, Flag, ChartNoAxesCombined,
  Building2, Settings as SettingsIcon, Search, Check, X, Ban, Play, Eye, Plus, Trash2,
  MoreHorizontal, AlertCircle, TrendingUp, Download, ExternalLink, LockKeyhole, RotateCcw,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  Alert, Avatar, Badge, Button, Card, Checkbox, EmptyState, Input, Modal,
  Select, StatusPill, Tabs, Textarea,
} from '../../components/ui'
import { MiniStat, PageHeader, StatCard } from '../../components/shared'
import { DEPARTMENTS, ROLE_LABELS } from '../../lib/constants'
import { formatCurrency, formatDate, timeAgo, uid } from '../../lib/utils'
import type { Campus, Category, Role, User } from '../../types'

function useScope() {
  const { currentUser, data } = useApp()
  const isSuper = currentUser?.role === 'super_admin'
  const campusIds = isSuper ? data.campuses.map((c) => c.id) : [currentUser?.campusId || '']
  return { isSuper, campusIds }
}

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp()
  if (!currentUser || !['super_admin', 'campus_admin'].includes(currentUser.role)) return <EmptyState icon={<LockKeyhole size={24} />} title="Administrator access only" description="This area is restricted to platform and campus administrators." action={<Link to="/app/dashboard" className="btn-primary">Back to dashboard</Link>} />
  return <>{children}</>
}

export function AdminOverview() {
  const { data } = useApp()
  const { isSuper, campusIds } = useScope()
  const users = data.users.filter((u) => campusIds.includes(u.campusId))
  const projects = data.projects.filter((p) => campusIds.includes(p.campusId))
  const services = data.services.filter((s) => campusIds.includes(s.campusId))
  const reports = data.reports.filter((r) => campusIds.includes(r.campusId) && r.status === 'open')
  const pending = users.filter((u) => u.verification === 'pending')
  const byCampus = data.campuses.filter((c) => campusIds.includes(c.id)).map((c) => ({
    c, users: users.filter((u) => u.campusId === c.id).length,
    projects: projects.filter((p) => p.campusId === c.id).length,
  }))
  return <div><PageHeader eyebrow={isSuper ? 'Platform' : 'Campus'} title="Administration overview" subtitle="Operational health across your scope." actions={<Link to="/admin/verifications" className="btn-primary !py-2"><ShieldCheck size={15} /> Review verifications</Link>} />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard icon={<Building2 size={19} />} label={isSuper ? 'Campuses' : 'Your campus'} value={isSuper ? data.campuses.length : 1} /><StatCard icon={<Users size={19} />} label="Members" value={users.length} tone="sage" /><StatCard icon={<BriefcaseBusiness size={19} />} label="Projects" value={projects.length} tone="blush" /><StatCard icon={<AlertCircle size={19} />} label="Pending / reports" value={pending.length + reports.length} /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-3"><Card className="p-5 lg:col-span-2"><h2 className="font-display text-lg font-bold">{isSuper ? 'Campus snapshot' : 'Campus snapshot'}</h2><div className="mt-4 space-y-3">{byCampus.map(({ c, users: uc, projects: pc }) => <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-app p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl font-display font-bold text-white" style={{ background: c.logoColor }}>{c.name[0]}</span><div className="min-w-0 flex-1"><div className="text-sm font-bold">{c.name}</div><div className="text-xs text-muted">{c.location} · {c.emailDomain}</div></div><StatusPill status={c.status} /><span className="text-xs text-muted">{uc} members</span><span className="text-xs text-muted">{pc} projects</span>{isSuper && <Link to="/admin/campuses" className="text-violet"><ExternalLink size={14} /></Link>}</div>)}</div></Card>
      <Card className="p-5"><h2 className="font-display text-lg font-bold">Quick actions</h2><div className="mt-4 grid gap-2">{[
        { to: '/admin/users', label: 'Manage members', icon: <Users size={16} /> },
        { to: '/admin/verifications', label: `Verifications (${pending.length})`, icon: <ShieldCheck size={16} /> },
        { to: '/admin/projects', label: 'Moderate projects', icon: <BriefcaseBusiness size={16} /> },
        { to: '/admin/reports', label: `Reports (${reports.length})`, icon: <Flag size={16} /> },
      ].map((a) => <Link key={a.to} to={a.to} className="flex items-center gap-2 rounded-xl border border-app px-3 py-2.5 text-sm font-medium hover:border-violet/40 hover:text-violet">{a.icon}{a.label}</Link>)}</div><div className="mt-5 border-t border-app pt-4"><div className="text-[11px] text-muted">Active services</div><div className="font-display text-2xl font-bold text-violet">{services.filter((s) => s.status === 'active').length}</div></div></Card></div>
    <Card className="mt-6 p-5"><h2 className="font-display text-lg font-bold">Latest activity</h2><div className="mt-4 grid gap-4 md:grid-cols-2">{data.activityLogs.filter((l) => campusIds.includes(l.campusId)).slice(0, 8).map((l) => <div key={l.id} className="flex items-start gap-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet" /><div><div className="text-sm font-medium">{l.action}</div><div className="text-xs text-muted">{l.detail}</div><div className="text-[10px] text-muted">{timeAgo(l.createdAt)}</div></div></div>)}</div></Card>
  </div>
}

export function UserManagement() {
  const { data, updateUser, logActivity, currentUser } = useApp()
  const { isSuper, campusIds } = useScope()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [campus, setCampus] = useState('')
  const [viewing, setViewing] = useState<User | null>(null)
  const users = data.users.filter((u) => campusIds.includes(u.campusId))
  const filtered = users.filter((u) => (u.fullName.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())) && (!role || u.role === role) && (!status || u.verification === status) && (!campus || u.campusId === campus))
  const act = (u: User, patch: Partial<User>, label: string) => { updateUser(u.id, patch); logActivity(label, `${u.fullName} — ${Object.entries(patch).map(([k, v]) => `${k}: ${v}`).join(', ')}`) }
  return <div><PageHeader eyebrow="People" title="User management" subtitle="Search, verify and manage every member in your scope." actions={<Badge tone="sage">{filtered.length} shown</Badge>} />
    <Card className="mb-5 p-4"><div className="grid gap-3 md:grid-cols-5"><div className="relative md:col-span-2"><Search size={15} className="absolute left-3 top-3.5 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} className="input !pl-9" placeholder="Search name or email" /></div><Select label="Role" value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option>{Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select><Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{['pending', 'verified', 'rejected', 'suspended'].map((s) => <option key={s} value={s}>{s}</option>)}</Select>{isSuper && <Select label="Campus" value={campus} onChange={(e) => setCampus(e.target.value)}><option value="">All campuses</option>{data.campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>}</div></Card>
    <Card className="overflow-x-auto"><table className="w-full min-w-[800px] text-sm"><thead className="border-b border-app text-left text-xs uppercase tracking-wide text-muted"><tr><th className="p-4">Member</th><th>Role</th><th>Campus</th><th>Status</th><th>Joined</th><th className="p-4 text-right">Actions</th></tr></thead><tbody>{filtered.map((u) => <tr key={u.id} className="border-b border-app last:border-0 hover:bg-lavender/5"><td className="p-4"><div className="flex items-center gap-3"><Avatar name={u.fullName} src={u.avatar} size={36} /><div><div className="font-semibold">{u.fullName}</div><div className="text-xs text-muted">{u.email}</div></div></div></td><td className="capitalize">{u.role.replace('_', ' ')}</td><td className="text-xs text-muted">{data.campuses.find((c) => c.id === u.campusId)?.name}</td><td><StatusPill status={u.verification} /></td><td className="text-xs text-muted">{formatDate(u.joinedAt)}</td><td className="p-4"><div className="flex justify-end gap-1"><button onClick={() => setViewing(u)} className="rounded-lg p-2 text-muted hover:bg-lavender/15 hover:text-violet" title="View"><Eye size={15} /></button>{u.verification !== 'verified' && <button onClick={() => act(u, { verification: 'verified' }, 'Verified user')} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50" title="Verify"><Check size={15} /></button>}{u.verification === 'verified' && <button onClick={() => act(u, { verification: 'suspended' }, 'Suspended user')} className="rounded-lg p-2 text-amber-600 hover:bg-amber-50" title="Suspend"><Ban size={15} /></button>}{u.verification === 'suspended' && <button onClick={() => act(u, { verification: 'verified' }, 'Reactivated user')} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50" title="Reactivate"><Play size={15} /></button>}<Select className="!w-auto !py-1 !text-xs" label="" value={u.role} onChange={(e) => act(u, { role: e.target.value as Role }, 'Changed role')} disabled={u.id === currentUser?.id}><option value="student">Student</option><option value="faculty">Faculty</option><option value="alumni">Alumni</option><option value="campus_admin">Campus Admin</option>{isSuper && <option value="super_admin">Super Admin</option>}</Select></div></td></tr>)}</tbody></table>{!filtered.length && <div className="p-8"><EmptyState icon={<Users size={24} />} title="No members found" description="Try adjusting your filters." /></div>}</Card>
    <Modal open={!!viewing} onClose={() => setViewing(null)} title="Member profile"><ViewingUser user={viewing} /></Modal>
  </div>
}

function ViewingUser({ user }: { user: User | null }) {
  const { data } = useApp()
  if (!user) return null
  return <div><div className="flex items-center gap-4"><Avatar name={user.fullName} src={user.avatar} size={64} /><div><div className="font-display text-lg font-bold">{user.fullName}</div><div className="text-sm text-muted">{user.email}</div><div className="mt-1"><StatusPill status={user.verification} /></div></div></div><div className="mt-5 grid grid-cols-2 gap-4 text-sm"><div><div className="text-[11px] text-muted">Role</div><div className="font-semibold capitalize">{user.role.replace('_', ' ')}</div></div><div><div className="text-[11px] text-muted">Department</div><div className="font-semibold">{user.department}</div></div><div><div className="text-[11px] text-muted">Campus</div><div className="font-semibold">{data.campuses.find((c) => c.id === user.campusId)?.name}</div></div><div><div className="text-[11px] text-muted">Joined</div><div className="font-semibold">{formatDate(user.joinedAt)}</div></div></div>{user.bio && <p className="mt-4 text-sm text-muted">{user.bio}</p>}<div className="mt-4 flex flex-wrap gap-1">{user.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div></div>
}

export function VerificationManagement() {
  const { data, updateUser, notify, logActivity } = useApp()
  const { campusIds } = useScope()
  const [tab, setTab] = useState('pending')
  const users = data.users.filter((u) => campusIds.includes(u.campusId) && (tab === 'all' || u.verification === tab))
  const decide = (u: User, status: 'verified' | 'rejected') => {
    updateUser(u.id, { verification: status })
    notify(u.id, `Verification ${status}`, status === 'verified' ? 'Your campus account is now verified.' : 'Please update your details and contact the campus admin.', status === 'verified' ? 'success' : 'warning')
    logActivity(`${status === 'verified' ? 'Verified' : 'Rejected'} user`, u.fullName)
  }
  return <div><PageHeader eyebrow="Trust & safety" title="Verification management" subtitle="Review campus membership requests before granting marketplace access." />
    <Card className="mb-5 overflow-hidden"><Tabs active={tab} onChange={setTab} tabs={[{ id: 'pending', label: 'Pending', count: data.users.filter((u) => campusIds.includes(u.campusId) && u.verification === 'pending').length }, { id: 'verified', label: 'Verified' }, { id: 'rejected', label: 'Rejected' }, { id: 'all', label: 'All' }]} /></Card>
    {users.length ? <div className="grid gap-4 md:grid-cols-2">{users.map((u) => <Card key={u.id} className="p-5"><div className="flex items-start gap-3"><Avatar name={u.fullName} src={u.avatar} size={48} /><div className="min-w-0 flex-1"><div className="font-display font-bold">{u.fullName}</div><div className="text-xs text-muted">{u.email}</div><div className="mt-2 flex flex-wrap gap-2"><Badge tone="lavender">{u.role.replace('_', ' ')}</Badge><Badge tone="gray">{data.campuses.find((c) => c.id === u.campusId)?.name}</Badge><StatusPill status={u.verification} /></div></div></div><div className="mt-4 grid grid-cols-2 gap-3 text-xs"><div><div className="text-muted">Department</div><div className="font-semibold">{u.department || '—'}</div></div><div><div className="text-muted">Applied</div><div className="font-semibold">{timeAgo(u.joinedAt)}</div></div></div><div className="mt-4 rounded-xl bg-lavender/8 p-3 text-xs text-muted">{u.email.split('@')[1] === data.campuses.find((c) => c.id === u.campusId)?.emailDomain.replace('@', '') ? 'Official campus email domain detected.' : 'Personal email — manual document review recommended.'}</div>{u.verification !== 'verified' && <div className="mt-4 flex gap-2"><Button size="sm" onClick={() => decide(u, 'verified')}><Check size={14} /> Approve</Button><Button size="sm" variant="ghost" onClick={() => decide(u, 'rejected')}><X size={14} /> Reject</Button></div>}</Card>)}</div> : <EmptyState icon={<ShieldCheck size={24} />} title="Nothing to review" description="No members match this verification status." />}
  </div>
}

export function ProjectManagement() {
  const { data, updateProject, logActivity } = useApp()
  const { campusIds } = useScope()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const projects = data.projects.filter((p) => campusIds.includes(p.campusId) && p.title.toLowerCase().includes(q.toLowerCase()) && (!status || p.status === status))
  return <div><PageHeader eyebrow="Marketplace" title="Project management" subtitle="Moderate listings and track project status across your scope." />
    <Card className="mb-5 p-4"><div className="flex flex-wrap gap-3"><div className="relative flex-1 min-w-[220px]"><Search size={15} className="absolute left-3 top-3.5 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} className="input !pl-9" placeholder="Search projects" /></div><Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="!w-52"><option value="">All statuses</option>{['open', 'in_progress', 'submitted', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</Select></div></Card>
    <Card className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead className="border-b border-app text-left text-xs uppercase tracking-wide text-muted"><tr><th className="p-4">Project</th><th>Owner</th><th>Campus</th><th>Budget</th><th>Status</th><th className="p-4 text-right">Actions</th></tr></thead><tbody>{projects.map((p) => <tr key={p.id} className="border-b border-app last:border-0"><td className="p-4"><div className="max-w-[260px] font-semibold">{p.title}</div><div className="text-xs text-muted">{p.category} · {formatDate(p.publishedAt)}</div></td><td className="text-xs">{data.users.find((u) => u.id === p.ownerId)?.fullName}</td><td className="text-xs text-muted">{data.campuses.find((c) => c.id === p.campusId)?.name.split(' ')[0]}</td><td className="font-semibold text-violet">{formatCurrency(p.budget)}</td><td><StatusPill status={p.status} /></td><td className="p-4"><div className="flex justify-end gap-2"><Link to={`/projects/${p.id}`} className="rounded-lg p-2 text-muted hover:text-violet"><Eye size={15} /></Link>{p.status !== 'cancelled' && <button onClick={() => { updateProject(p.id, { status: 'cancelled' }); logActivity('Removed project', p.title) }} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50" title="Remove"><Trash2 size={15} /></button>}</div></td></tr>)}</tbody></table>{!projects.length && <div className="p-8"><EmptyState icon={<BriefcaseBusiness size={24} />} title="No projects found" description="Try another search term." /></div>}</Card>
  </div>
}

export function ServiceManagement() {
  const { data, updateService, logActivity } = useApp()
  const { campusIds } = useScope()
  const [status, setStatus] = useState('')
  const services = data.services.filter((s) => campusIds.includes(s.campusId) && (!status || s.status === status))
  return <div><PageHeader eyebrow="Marketplace" title="Service management" subtitle="Review and moderate service listings in your scope." actions={<Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="!w-48"><option value="">All statuses</option>{['active', 'paused', 'removed'].map((s) => <option key={s}>{s}</option>)}</Select>} />
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{services.map((s) => <Card key={s.id} className="p-5"><div className="flex items-start justify-between gap-3"><div><div className="font-display font-bold">{s.title}</div><div className="text-xs text-muted">by {data.users.find((u) => u.id === s.freelancerId)?.fullName}</div></div><StatusPill status={s.status} /></div><p className="mt-2 line-clamp-2 text-sm text-muted">{s.description}</p><div className="mt-3 flex items-center justify-between text-xs"><span className="text-muted">{s.category}</span><span className="font-bold text-violet">{formatCurrency(s.price)}</span></div><div className="mt-4 flex gap-2 border-t border-app pt-3"><Button size="sm" variant="ghost" onClick={() => { updateService(s.id, { status: s.status === 'active' ? 'paused' : 'active' }); logActivity('Updated service status', s.title) }}>{s.status === 'active' ? <><Ban size={13} /> Pause</> : <><Play size={13} /> Activate</>}</Button><Button size="sm" variant="ghost" className="!text-rose-600" onClick={() => { updateService(s.id, { status: 'removed' }); logActivity('Removed service', s.title) }}><Trash2 size={13} /> Remove</Button></div></Card>)}</div>
    {!services.length && <EmptyState icon={<Sparkles size={24} />} title="No services found" description="Try a different status filter." />}
  </div>
}

export function CategoryManagement() {
  const { data, addCategory, removeCategory, logActivity, currentUser } = useApp()
  const { isSuper } = useScope()
  const [tab, setTab] = useState('project')
  const [name, setName] = useState('')
  const [open, setOpen] = useState(false)
  const cats = data.categories.filter((c) => c.type === tab && (isSuper || c.campusId === 'global' || c.campusId === currentUser?.campusId))
  const add = () => { if (!name.trim()) return; addCategory({ id: uid('cat'), campusId: isSuper ? 'global' : currentUser!.campusId, type: tab as 'project' | 'service', name, icon: 'Sparkles', count: 0 }); logActivity('Created category', name); setName(''); setOpen(false) }
  return <div><PageHeader eyebrow="Taxonomy" title="Category management" subtitle="Organise how members discover work and services." actions={<Button onClick={() => setOpen(true)}><Plus size={15} /> Add category</Button>} />
    <Card className="mb-5 overflow-hidden"><Tabs active={tab} onChange={setTab} tabs={[{ id: 'project', label: 'Project categories', count: data.categories.filter((c) => c.type === 'project').length }, { id: 'service', label: 'Service categories', count: data.categories.filter((c) => c.type === 'service').length }]} /></Card>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{cats.map((c) => <Card key={c.id} className="flex items-center gap-3 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/18 text-violet"><SlidersHorizontal size={17} /></span><div className="min-w-0 flex-1"><div className="text-sm font-bold">{c.name}</div><div className="text-xs text-muted">{c.count} listings · {c.campusId === 'global' ? 'Global' : 'Campus'}</div></div>{c.campusId !== 'global' && <button onClick={() => { removeCategory(c.id); logActivity('Removed category', c.name) }} className="text-rose-500"><Trash2 size={15} /></button>}</Card>)}</div>
    <Modal open={open} onClose={() => setOpen(false)} title={`Add ${tab} category`}><Input label="Category name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AI & Automation" /><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={add}>Add category</Button></div></Modal>
  </div>
}

export function ReportsModeration() {
  const { data, updateReport, logActivity } = useApp()
  const { campusIds } = useScope()
  const [tab, setTab] = useState('open')
  const reports = data.reports.filter((r) => campusIds.includes(r.campusId) && (tab === 'all' || r.status === tab))
  return <div><PageHeader eyebrow="Trust & safety" title="Reports & moderation" subtitle="Resolve community reports with a clear audit trail." />
    <Card className="mb-5 overflow-hidden"><Tabs active={tab} onChange={setTab} tabs={[{ id: 'open', label: 'Open', count: data.reports.filter((r) => r.status === 'open').length }, { id: 'resolved', label: 'Resolved' }, { id: 'dismissed', label: 'Dismissed' }, { id: 'all', label: 'All' }]} /></Card>
    {reports.length ? <div className="space-y-3">{reports.map((r) => <Card key={r.id} className="flex flex-wrap items-start gap-4 p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Flag size={18} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-display font-bold capitalize">{r.targetType} report</span><StatusPill status={r.status} /></div><p className="mt-1 text-sm text-muted">{r.reason}</p><div className="mt-1 text-[11px] text-muted">Reported by {data.users.find((u) => u.id === r.reporterId)?.fullName} · {timeAgo(r.createdAt)}</div></div>{r.status === 'open' && <div className="flex gap-2"><Button size="sm" onClick={() => { updateReport(r.id, 'resolved'); logActivity('Resolved report', r.reason) }}><Check size={14} /> Resolve</Button><Button size="sm" variant="ghost" onClick={() => { updateReport(r.id, 'dismissed'); logActivity('Dismissed report', r.reason) }}>Dismiss</Button></div>}</Card>)}</div> : <EmptyState icon={<Flag size={24} />} title="No reports here" description="Community reports will appear here for review." />}
  </div>
}

export function Analytics() {
  const { data } = useApp()
  const { campusIds } = useScope()
  const users = data.users.filter((u) => campusIds.includes(u.campusId))
  const projects = data.projects.filter((p) => campusIds.includes(p.campusId))
  const monthly = [3, 5, 4, 8, 6, 9, 7, 11, 10, 13, 9, 14]
  const max = Math.max(...monthly)
  return <div><PageHeader eyebrow="Insights" title="Analytics" subtitle="Activity and growth across your scope." />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard icon={<Users size={19} />} label="Members" value={users.length} /><StatCard icon={<BriefcaseBusiness size={19} />} label="Projects" value={projects.length} tone="sage" /><StatCard icon={<Sparkles size={19} />} label="Services" value={data.services.filter((s) => campusIds.includes(s.campusId)).length} tone="blush" /><StatCard icon={<TrendingUp size={19} />} label="Completion rate" value={`${projects.length ? Math.round(projects.filter((p) => p.status === 'completed').length / projects.length * 100) : 0}%`} /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2"><Card className="p-6"><h2 className="font-display text-lg font-bold">Project activity (sample trend)</h2><div className="mt-6 flex h-48 items-end gap-2">{monthly.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t-lg bg-violet/80 transition hover:bg-violet" style={{ height: `${(v / max) * 100}%` }} title={`${v} projects`} /><span className="text-[10px] text-muted">{['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}</span></div>)}</div><p className="mt-3 text-[11px] text-muted">Illustrative sample trend — not a live analytics pipeline.</p></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Breakdowns</h2><div className="mt-5 space-y-4">{(['student', 'faculty', 'alumni', 'campus_admin'] as const).map((r) => <div key={r}><div className="flex justify-between text-xs"><span className="capitalize text-muted">{r.replace('_', ' ')}</span><b>{users.filter((u) => u.role === r).length}</b></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--muted)]/10"><div className="h-full rounded-full bg-violet" style={{ width: `${users.filter((u) => u.role === r).length / Math.max(1, users.length) * 100}%` }} /></div></div>)}</div><div className="mt-6 grid grid-cols-2 gap-3"><MiniStat icon={<BriefcaseBusiness size={16} />} label="Open" value={projects.filter((p) => p.status === 'open').length} /><MiniStat icon={<ShieldCheck size={16} />} label="Completed" value={projects.filter((p) => p.status === 'completed').length} /></div></Card></div>
  </div>
}

export function CampusManagement() {
  const { data, addCampus, updateCampus, updateUser, logActivity, currentUser } = useApp()
  const [editing, setEditing] = useState<Campus | null>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', slug: '', location: '', emailDomain: '@', description: '', website: '' })
  const [assign, setAssign] = useState<{ campusId: string; userId: string } | null>(null)
  const start = (c?: Campus) => { setEditing(c || null); setForm(c ? { name: c.name, slug: c.slug, location: c.location, emailDomain: c.emailDomain, description: c.description, website: c.website } : { name: '', slug: '', location: '', emailDomain: '@', description: '', website: '' }); setOpen(true) }
  const save = () => {
    if (!form.name.trim() || !form.slug.trim() || !form.emailDomain.includes('@')) return
    if (editing) { updateCampus(editing.id, { ...form }); logActivity('Updated campus', form.name) }
    else { addCampus({ id: uid('camp'), ...form, logoColor: '#7965C1', coverGradient: 'from-[#7965C1] via-[#A99BEA] to-[#F4E9ED]', status: 'inactive', createdAt: new Date().toISOString(), settings: { allowStudentPosting: true, requireVerification: true, autoApproveDomain: false } }); logActivity('Created campus', form.name) }
    setOpen(false)
  }
  return <div><PageHeader eyebrow="SaaS control" title="Campus management" subtitle="Create campuses, configure branding and assign administrators." actions={<Button onClick={() => start()}><Plus size={15} /> New campus</Button>} />
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{data.campuses.map((c) => { const admins = data.users.filter((u) => u.campusId === c.id && u.role === 'campus_admin'); const members = data.users.filter((u) => u.campusId === c.id).length; return <Card key={c.id} className="overflow-hidden"><div className={`h-24 bg-gradient-to-r ${c.coverGradient}`} /><div className="p-5"><div className="-mt-10 mb-4 flex h-12 w-12 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white shadow" style={{ background: c.logoColor }}>{c.name[0]}</div><div className="flex flex-wrap items-center gap-2"><h3 className="font-display font-bold">{c.name}</h3><StatusPill status={c.status} /></div><div className="mt-1 text-xs text-muted">/{c.slug} · {c.location}</div><p className="mt-3 line-clamp-2 text-sm text-muted">{c.description}</p><div className="mt-4 grid grid-cols-2 gap-2 text-xs"><div><div className="text-muted">Members</div><div className="font-bold">{members}</div></div><div><div className="text-muted">Domain</div><div className="font-semibold">{c.emailDomain}</div></div></div><div className="mt-4 border-t border-app pt-4"><div className="text-[11px] text-muted">Campus admins</div><div className="mt-1 flex flex-wrap gap-1">{admins.length ? admins.map((a) => <Badge key={a.id} tone="lavender">{a.fullName}</Badge>) : <span className="text-xs text-muted">None assigned</span>}</div></div><div className="mt-4 flex flex-wrap gap-2"><Button size="sm" variant="ghost" onClick={() => start(c)}><SettingsIcon size={13} /> Configure</Button><Button size="sm" variant="ghost" onClick={() => { updateCampus(c.id, { status: c.status === 'active' ? 'inactive' : 'active' }); logActivity('Toggled campus status', c.name) }}>{c.status === 'active' ? <><Ban size={13} /> Deactivate</> : <><Play size={13} /> Activate</>}</Button><Button size="sm" variant="soft" onClick={() => setAssign({ campusId: c.id, userId: '' })}><Users size={13} /> Assign admin</Button></div></div></Card> })}</div>
    <Modal open={open} onClose={() => setOpen(false)} title={editing ? `Configure ${editing.name}` : 'Create campus'}><div className="space-y-4"><Input label="Campus name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><div className="grid grid-cols-2 gap-4"><Input label="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s/g, '-') })} placeholder="campus-a" /><Input label="Email domain" value={form.emailDomain} onChange={(e) => setForm({ ...form, emailDomain: e.target.value })} placeholder="@campus.edu" /></div><Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /><Input label="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://…" /><Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />{editing && <div className="space-y-2 rounded-xl border border-app p-3"><div className="text-xs font-bold">Campus settings</div><Checkbox checked={editing.settings.requireVerification} onChange={(v) => { setEditing({ ...editing, settings: { ...editing.settings, requireVerification: v } }); updateCampus(editing.id, { settings: { ...editing.settings, requireVerification: v } }) }} label="Require verification before marketplace access" /><Checkbox checked={editing.settings.autoApproveDomain} onChange={(v) => { setEditing({ ...editing, settings: { ...editing.settings, autoApproveDomain: v } }); updateCampus(editing.id, { settings: { ...editing.settings, autoApproveDomain: v } }) }} label="Auto-approve official email domains" /><Checkbox checked={editing.settings.allowStudentPosting} onChange={(v) => { setEditing({ ...editing, settings: { ...editing.settings, allowStudentPosting: v } }); updateCampus(editing.id, { settings: { ...editing.settings, allowStudentPosting: v } }) }} label="Allow students to post projects" /></div>}</div><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Save campus</Button></div></Modal>
    <Modal open={!!assign} onClose={() => setAssign(null)} title="Assign campus administrator"><Select label="Member" value={assign?.userId || ''} onChange={(e) => setAssign(assign ? { ...assign, userId: e.target.value } : null)}><option value="">Select a member</option>{data.users.filter((u) => u.campusId === assign?.campusId && u.id !== currentUser?.id).map((u) => <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>)}</Select><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setAssign(null)}>Cancel</Button><Button onClick={() => { if (assign?.userId) { updateUser(assign.userId, { role: 'campus_admin' }); logActivity('Assigned campus admin', data.users.find((u) => u.id === assign.userId)?.fullName || ''); setAssign(null) } }}>Assign</Button></div></Modal>
  </div>
}

export function PlatformSettings() {
  const { logActivity, resetDemo } = useApp()
  const { isSuper } = useScope()
  const KEY = 'cfh_platform_settings'
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } }
  const [settings, setSettings] = useState(() => ({ platformName: 'Campus Freelance Hub', allowRegistration: true, requireVerification: true, maintenanceMode: false, defaultRole: 'student', ...read() }))
  const save = (patch: Partial<typeof settings>) => { const next = { ...settings, ...patch }; setSettings(next); localStorage.setItem(KEY, JSON.stringify(next)); logActivity('Updated platform settings', Object.keys(patch).join(', ')) }
  return <div><PageHeader eyebrow="Configuration" title={isSuper ? 'Platform settings' : 'Campus settings'} subtitle="General configuration persisted locally in this demo build." />
    {!isSuper && <div className="mb-4"><Alert tone="info">Campus administrators can view global platform defaults here. Campus-specific branding and rules are managed by the platform super admin.</Alert></div>}
    <div className="grid gap-5 lg:grid-cols-2"><Card className="p-6"><h2 className="font-display text-lg font-bold">Branding & general</h2><div className="mt-4 space-y-4"><Input label="Platform name" value={settings.platformName} onChange={(e) => save({ platformName: e.target.value })} /><Select label="Default registration role" value={settings.defaultRole} onChange={(e) => save({ defaultRole: e.target.value })}><option value="student">Student</option><option value="faculty">Faculty</option><option value="alumni">Alumni</option></Select></div></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Registration & verification</h2><div className="mt-4 space-y-3"><Checkbox checked={settings.allowRegistration} onChange={(v) => save({ allowRegistration: v })} label="Allow new registrations" /><Checkbox checked={settings.requireVerification} onChange={(v) => save({ requireVerification: v })} label="Require verification before marketplace access" /><Checkbox checked={settings.maintenanceMode} onChange={(v) => save({ maintenanceMode: v })} label="Maintenance mode banner (demo)" /></div><p className="mt-4 text-xs text-muted">In a live deployment these flags belong in Supabase/Neon and platform settings table with admin-only RLS.</p></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Security</h2><div className="mt-3 flex items-start gap-2 text-xs text-muted"><LockKeyhole size={15} className="mt-0.5 shrink-0 text-violet" /><span>Authentication, password reset, session management and file access are enforced by the backend in live mode. Never expose service-role keys in frontend code.</span></div><div className="mt-4 flex gap-2"><Button variant="ghost" size="sm" onClick={() => { resetDemo(); window.location.href = '/' }}><RotateCcw size={14} /> Reset demo data</Button></div></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Deployment readiness</h2><ul className="mt-3 space-y-2 text-xs text-muted"><li className="flex gap-2"><Check size={14} className="text-emerald-500" /> Environment-based backend configuration</li><li className="flex gap-2"><Check size={14} className="text-emerald-500" /> Tenant-scoped queries and RLS migration files</li><li className="flex gap-2"><Check size={14} className="text-emerald-500" /> Vercel production build configuration</li><li className="flex gap-2"><Check size={14} className="text-emerald-500" /> No real payments or simulated transactions</li></ul></Card>
    </div>
  </div>
}

export function AdminPage({ page }: { page: keyof typeof pages }) {
  const Content = pages[page]
  return <AdminGuard><Content /></AdminGuard>
}

const pages = {
  overview: AdminOverview, users: UserManagement, verifications: VerificationManagement,
  projects: ProjectManagement, services: ServiceManagement, categories: CategoryManagement,
  reports: ReportsModeration, analytics: Analytics, campuses: CampusManagement, settings: PlatformSettings,
}

export { DEPARTMENTS }
