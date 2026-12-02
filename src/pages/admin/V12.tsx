import { useMemo, useState } from 'react'
import {
  Search, Eye, Check, Ban, TrendingUp, AlertCircle, ShieldCheck, GraduationCap,
  Sparkles, Filter, ScrollText,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Avatar, Badge, Button, Card, EmptyState, Input, Modal, Select, StatusPill, Textarea } from '../../components/ui'
import { PageHeader } from '../../components/shared'
import { ROLE_LABELS } from '../../lib/constants'
import { formatDate, timeAgo } from '../../lib/utils'
import type { User } from '../../types'
import { useAdminScope } from './V11'

/** Role-scoped profile auditing across the four administrative levels. */
export default function ProfileAudit() {
  const app = useApp()
  const scope = useAdminScope()
  const { data, currentUser, audit, updateUser, notify } = app
  const { role, isOwner, isState, isCampus, isDept } = scope
  const [q, setQ] = useState('')
  const [stateId, setStateId] = useState('')
  const [campusId, setCampusId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [verification, setVerification] = useState('')
  const [inspecting, setInspecting] = useState<User | null>(null)
  const [reason, setReason] = useState('')

  const scoped = useMemo(() => data.users.filter((u) => {
    if (isState && u.stateId !== currentUser?.stateId) return false
    if (isCampus && u.campusId !== currentUser?.campusId) return false
    if (isDept && u.departmentId !== currentUser?.departmentId) return false
    return true
  }), [data.users, isState, isCampus, isDept, currentUser])

  const users = scoped.filter((u) => {
    if (q && !(u.fullName.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()))) return false
    if (stateId && u.stateId !== stateId) return false
    if (campusId && u.campusId !== campusId) return false
    if (courseId && u.courseId !== courseId) return false
    if (departmentId && u.departmentId !== departmentId) return false
    if (roleFilter && u.role !== roleFilter) return false
    if (verification && u.verification !== verification) return false
    return true
  })

  const campuses = data.campuses.filter((c) => !stateId || c.stateId === stateId)
  const courses = data.courses.filter((c) => !campusId || c.campusId === campusId)
  const departments = data.departments.filter((d) => (!campusId || d.campusId === campusId) && (!courseId || d.courseId === courseId))

  const record = (user: User, action: string, detail: string) => audit({
    actorId: currentUser?.id || 'system', actorRole: currentUser?.role || 'super_admin',
    stateId: user.stateId, campusId: user.campusId, departmentId: user.departmentId,
    action, targetType: 'user_profile', targetId: user.id, outcome: 'success', metadata: detail, reason: reason || undefined,
  })

  const verify = (user: User) => {
    updateUser(user.id, { verification: 'verified' })
    record(user, 'Verified profile', 'Academic information reviewed')
    notify(user.id, 'Profile verified', 'Your campus profile has been verified.', 'success', '/app/profile')
    setReason('')
  }
  const suspend = (user: User) => {
    if (!reason.trim()) return
    updateUser(user.id, { verification: 'suspended' })
    record(user, 'Suspended profile', 'Suspended after profile review')
    notify(user.id, 'Profile suspended', 'Please contact your campus administrator.', 'warning')
    setReason('')
  }
  const escalate = (user: User) => {
    if (!reason.trim()) return
    record(user, 'Escalated suspicious registration', 'Escalated to higher administrative level')
    notify('usr_super', 'Registration escalated', `${user.fullName} was escalated for review by ${currentUser?.fullName}.`, 'warning')
    setReason('')
  }

  const scopeLabel = isOwner ? 'All states' : isState ? data.states.find((s) => s.id === currentUser?.stateId)?.name : isCampus ? data.campuses.find((c) => c.id === currentUser?.campusId)?.name : data.departments.find((d) => d.id === currentUser?.departmentId)?.name

  return <div><PageHeader eyebrow="Profile auditing" title="User profiles" subtitle={`Academic and professional profiles within your scope: ${scopeLabel || 'your assignment'}.`} />
    <div className="mb-4"><Alert tone="warning">A completed registration form is not proof of verified college membership. Review academic claims and supporting evidence before verifying an account.</Alert></div>
    <Card className="mb-5 p-4"><div className="relative mb-3"><Search size={15} className="absolute left-3 top-3.5 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} className="input !pl-9" placeholder="Search by name or email" /></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <Select label="State" value={stateId} onChange={(e) => { setStateId(e.target.value); setCampusId(''); setCourseId(''); setDepartmentId('') }}><option value="">All states</option>{data.states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
        <Select label="College" value={campusId} onChange={(e) => { setCampusId(e.target.value); setCourseId(''); setDepartmentId('') }}><option value="">All colleges</option>{campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select label="Course" value={courseId} onChange={(e) => { setCourseId(e.target.value); setDepartmentId('') }}><option value="">All courses</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select label="Department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}><option value="">All departments</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select>
        <Select label="Role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}><option value="">All roles</option>{Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        <Select label="Verification" value={verification} onChange={(e) => setVerification(e.target.value)}><option value="">Any status</option>{['verified', 'pending', 'rejected', 'suspended'].map((s) => <option key={s}>{s}</option>)}</Select>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted"><Filter size={13} /> {users.length} of {scoped.length} profiles in scope</div>
    </Card>

    <Card className="overflow-x-auto"><table className="w-full min-w-[1000px] text-sm"><thead className="border-b border-app text-left text-xs uppercase tracking-wide text-muted"><tr><th className="p-4">Member</th><th>Role</th><th>Academic identity</th><th>Skills</th><th>Status</th><th>Joined</th><th className="p-4 text-right">Actions</th></tr></thead><tbody>{users.map((u) => <tr key={u.id} className="border-b border-app last:border-0 hover:bg-lavender/5"><td className="p-4"><div className="flex items-center gap-3"><Avatar name={u.fullName} src={u.avatar} size={36} /><div><div className="font-semibold">{u.fullName}</div><div className="text-xs text-muted">{u.email}</div></div></div></td><td className="text-xs capitalize">{ROLE_LABELS[u.role]}</td><td className="text-xs text-muted"><div>{data.campuses.find((c) => c.id === u.campusId)?.name || '—'}</div><div>{data.courses.find((c) => c.id === u.courseId)?.name || '—'} · {data.departments.find((d) => d.id === u.departmentId)?.name || u.department || '—'}</div></td><td className="text-xs"><Badge tone="lavender">{u.skills.length} skills</Badge></td><td><StatusPill status={u.verification} /></td><td className="text-xs text-muted">{formatDate(u.joinedAt)}</td><td className="p-4"><div className="flex justify-end gap-1"><button onClick={() => { setInspecting(u); setReason('') }} className="rounded-lg p-2 text-muted hover:bg-lavender/15 hover:text-violet" title="Inspect profile"><Eye size={15} /></button>{u.verification !== 'verified' && <button onClick={() => verify(u)} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50" title="Verify"><Check size={15} /></button>}{(isOwner || isState || isCampus) && <button onClick={() => { setInspecting(u); setReason('') }} className="rounded-lg p-2 text-amber-600 hover:bg-amber-50" title="Suspend"><Ban size={15} /></button>}</div></td></tr>)}</tbody></table>{!users.length && <div className="p-8"><EmptyState icon={<Search size={24} />} title="No profiles found" description="No members match your filters within your administrative scope." /></div>}</Card>

    <Modal open={!!inspecting} onClose={() => setInspecting(null)} title={inspecting ? `${inspecting.fullName} — profile` : 'Profile'} size="lg">{inspecting && <div>
      <div className="flex flex-wrap items-center gap-4"><Avatar name={inspecting.fullName} src={inspecting.avatar} size={72} /><div><div className="font-display text-lg font-bold">{inspecting.fullName}</div><div className="text-sm text-muted">{inspecting.email}</div><div className="mt-1"><StatusPill status={inspecting.verification} /></div></div><Badge tone="gray">{ROLE_LABELS[inspecting.role]}</Badge></div>
      {inspecting.intro && <p className="mt-4 text-sm font-medium text-violet">{inspecting.intro}</p>}
      {inspecting.bio && <p className="mt-2 text-sm text-muted">{inspecting.bio}</p>}
      <div className="mt-5 rounded-xl border border-app p-4"><div className="flex items-center gap-2 text-sm font-bold"><GraduationCap size={16} className="text-violet" /> Academic identity</div><div className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><div className="text-[10px] text-muted">State</div><div className="font-semibold">{data.states.find((s) => s.id === inspecting.stateId)?.name || '—'}</div></div><div><div className="text-[10px] text-muted">College</div><div className="font-semibold">{data.campuses.find((c) => c.id === inspecting.campusId)?.name || '—'}</div></div><div><div className="text-[10px] text-muted">Course</div><div className="font-semibold">{data.courses.find((c) => c.id === inspecting.courseId)?.name || '—'}</div></div><div><div className="text-[10px] text-muted">Department / branch</div><div className="font-semibold">{data.departments.find((d) => d.id === inspecting.departmentId)?.name || inspecting.department || '—'}</div></div><div><div className="text-[10px] text-muted">Academic year</div><div className="font-semibold">{inspecting.academicYear || inspecting.graduationYear || '—'}</div></div><div><div className="text-[10px] text-muted">Joined</div><div className="font-semibold">{timeAgo(inspecting.joinedAt)}</div></div></div></div>
      <div className="mt-4 rounded-xl border border-app p-4"><div className="flex items-center gap-2 text-sm font-bold"><Sparkles size={16} className="text-violet" /> Professional skills</div><div className="mt-2 flex flex-wrap gap-1">{inspecting.skills.length ? inspecting.skills.map((s) => <span key={s} className="chip">{s}</span>) : <span className="text-sm text-muted">No skills selected.</span>}</div><div className="mt-3 text-xs text-muted">{data.skills.filter((s) => inspecting.skills.includes(s.name)).length} of these skills come from department recommendations.</div></div>
      {inspecting.portfolio.length > 0 && <div className="mt-4"><div className="text-sm font-bold">Portfolio</div><div className="mt-2 space-y-2">{inspecting.portfolio.map((p) => <div key={p.id} className="rounded-lg border border-app p-3 text-sm"><div className="font-semibold">{p.title}</div><div className="text-xs text-muted">{p.description}</div></div>)}</div></div>}
      <div className="mt-4 rounded-xl border border-app p-4"><div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck size={16} className="text-violet" /> Administrative changes</div><div className="mt-2 space-y-2">{data.adminAuditLogs.filter((a) => a.targetId === inspecting.id).slice(0, 5).map((a) => <div key={a.id} className="text-xs"><b>{a.action}</b> · {ROLE_LABELS[a.actorRole]} · {timeAgo(a.createdAt)}{a.reason ? ` · ${a.reason}` : ''}</div>)}{!data.adminAuditLogs.some((a) => a.targetId === inspecting.id) && <p className="text-xs text-muted">No recorded administrative changes for this profile.</p>}</div></div>
      <div className="mt-5 border-t border-app pt-4"><Textarea label="Reason (required for suspension or escalation)" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Record evidence and context…" /><div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={() => verify(inspecting)}><Check size={14} /> Verify profile</Button><Button size="sm" variant="soft" disabled={!reason.trim()} onClick={() => escalate(inspecting)}><TrendingUp size={14} /> Escalate</Button><Button size="sm" variant="danger" disabled={!reason.trim()} onClick={() => { suspend(inspecting); setInspecting(null) }}><Ban size={14} /> Suspend</Button><Button size="sm" variant="ghost" onClick={() => setInspecting(null)}>Close</Button></div><p className="mt-2 text-[11px] text-muted">Every decision is written to the administrative audit log with your role and scope.</p></div>
    </div>}</Modal>

    <Card className="mt-6 p-5"><div className="flex items-center gap-2"><ScrollText size={17} className="text-violet" /><h2 className="font-display text-lg font-bold">Popular skills in your scope</h2></div><div className="mt-3 flex flex-wrap gap-2">{Object.entries(scoped.reduce<Record<string, number>>((acc, u) => { u.skills.forEach((s) => { acc[s] = (acc[s] || 0) + 1 }); return acc }, {})).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([name, count]) => <Badge key={name} tone="lavender">{name} · {count}</Badge>)}</div>{isDept && <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><AlertCircle size={13} /> Department admins can recommend new skills or flag outdated ones in Skills Management.</p>}{isOwner && <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><ShieldCheck size={13} /> Platform Owner can inspect profiles across all states and audit every administrative change.</p>}
    </Card>
  </div>
}
