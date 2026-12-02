import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, MapPin, Globe, Building2, Layers, BookOpen, Share2, Copy,
  Sparkles, ShieldCheck, CheckCircle2, Upload, LockKeyhole, GraduationCap, Users,
  ClipboardCheck, Mail,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Avatar, Badge, Button, Card, EmptyState, Input, Select, Textarea } from '../../components/ui'
import { ProjectCard, ServiceCard } from '../../components/shared'
import { INDIAN_STATES, INSTITUTION_TYPES } from '../../lib/constants'

function ShareButton({ label }: { label: string }) {
  const [copied, setCopied] = useState(false)
  return <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard?.writeText(window.location.href); setCopied(true) }}><Copy size={14} /> {copied ? 'Copied!' : label}</Button>
}

export function StateProfilePage() {
  const { data } = useApp()
  const { slug } = useParams()
  const state = data.states.find((s) => s.slug === slug)
  if (!state) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState icon={<MapPin size={24} />} title="State not found" description="This state profile does not exist or is not available." action={<Link to="/" className="btn-primary">Back home</Link>} /></div>
  const admin = data.users.find((u) => u.id === state.adminId)
  const campuses = data.campuses.filter((c) => c.stateId === state.id && c.status === 'active')
  return <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <Link to="/" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-violet"><ArrowLeft size={15} /> Back to platform</Link>
    <Card className="overflow-hidden"><div className="h-44 sm:h-56" style={{ background: `linear-gradient(135deg, ${state.coverColor}, #A99BEA, #F4E9ED)` }} /><div className="p-6 sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><Badge tone="sage"><ShieldCheck size={11} /> Verified state space</Badge><h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">{state.name}</h1><p className="mt-2 max-w-2xl text-sm text-muted">{state.description}</p></div><ShareButton label="Copy state link" /></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-xl border border-app p-4"><div className="font-display text-2xl font-bold text-violet">{campuses.length}</div><div className="text-xs text-muted">Approved campuses</div></div><div className="rounded-xl border border-app p-4"><div className="font-display text-2xl font-bold text-violet">{data.users.filter((u) => u.stateId === state.id).length}</div><div className="text-xs text-muted">Campus members</div></div><div className="rounded-xl border border-app p-4"><div className="font-display text-2xl font-bold text-violet">{data.projects.filter((p) => campuses.some((c) => c.id === p.campusId)).length}</div><div className="text-xs text-muted">Marketplace projects</div></div></div>
    </div></Card>
    {admin && <Card className="mt-6 p-6"><h2 className="font-display text-lg font-bold">State administration</h2><div className="mt-4 flex flex-wrap items-center gap-4"><Avatar name={admin.fullName} src={admin.avatar} size={64} /><div><div className="font-display font-bold">{admin.fullName}</div><div className="text-sm text-muted">{admin.designation || 'State Administrator'}</div><div className="mt-1 text-xs text-muted">{admin.bio}</div></div><Badge tone="sage"><ShieldCheck size={11} /> Official profile</Badge></div><p className="mt-4 text-xs text-muted">Personal contact details and verification documents are not publicly visible.</p></Card>}
    <div className="mt-8"><h2 className="font-display text-2xl font-bold">Campus directory</h2><p className="mt-1 text-sm text-muted">Approved campuses in {state.name}.</p><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{campuses.map((c) => <Link key={c.id} to={`/campus/${c.slug}`} className="card overflow-hidden transition hover:-translate-y-0.5 hover:border-violet/30 hover:shadow-lift"><div className="h-24" style={{ background: `linear-gradient(135deg, ${c.logoColor}, #A99BEA)` }} /><div className="p-5"><div className="font-display font-bold">{c.name}</div><div className="mt-1 text-xs text-muted">{c.location}</div><p className="mt-2 line-clamp-2 text-sm text-muted">{c.description}</p><div className="mt-3 text-xs font-semibold text-violet">View campus →</div></div></Link>)}</div>{!campuses.length && <div className="mt-4"><EmptyState icon={<Building2 size={24} />} title="No approved campuses yet" description="Campuses appear here after state admin approval." /></div>}</div>
  </div>
}

export function CampusProfilePage() {
  const { data } = useApp()
  const { slug } = useParams()
  const campus = data.campuses.find((c) => c.slug === slug)
  if (!campus || campus.status !== 'active') return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState icon={<Building2 size={24} />} title="Campus page unavailable" description="Only approved, active campuses have public pages." action={<Link to="/" className="btn-primary">Back home</Link>} /></div>
  const courses = data.courses.filter((c) => c.campusId === campus.id && c.active)
  const departments = data.departments.filter((d) => d.campusId === campus.id && d.active)
  const projects = data.projects.filter((p) => p.campusId === campus.id && p.status === 'open').slice(0, 3)
  const services = data.services.filter((s) => s.campusId === campus.id && s.status === 'active').slice(0, 3)
  return <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
    <Link to="/" className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted hover:text-violet"><ArrowLeft size={15} /> Back to platform</Link>
    <Card className="overflow-hidden"><div className="h-40 overflow-hidden sm:h-52" style={{ background: campus.bannerUrl ? `url(${campus.bannerUrl}) center/cover` : `linear-gradient(135deg, ${campus.logoColor}, #A99BEA)` }} /><div className="p-6 sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div className="flex items-start gap-4"><span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl font-display text-2xl font-extrabold text-white shadow-soft" style={{ background: campus.logoColor }}>{campus.logoUrl ? <img src={campus.logoUrl} alt="" className="h-full w-full object-cover" /> : campus.name[0]}</span><div><Badge tone="sage"><ShieldCheck size={11} /> Approved campus</Badge><h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">{campus.name}</h1><div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted"><span className="inline-flex items-center gap-1"><MapPin size={14} /> {campus.location}</span><a href={campus.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-violet"><Globe size={14} /> Website</a></div></div></div><ShareButton label="Share campus" /></div><p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted">{campus.description}</p><div className="mt-4 flex flex-wrap gap-2"><Badge tone="lavender">{campus.institutionType || 'Campus'}</Badge><Badge tone="gray">{campus.emailDomain}</Badge>{data.states.find((s) => s.id === campus.stateId) && <Link to={`/states/${data.states.find((s) => s.id === campus.stateId)!.slug}`}><Badge tone="sage">{data.states.find((s) => s.id === campus.stateId)!.name}</Badge></Link>}</div></div></Card>
    <div className="mt-8 grid gap-6 lg:grid-cols-2"><Card className="p-6"><h2 className="font-display text-xl font-bold">Academic programmes</h2><div className="mt-4 space-y-4">{courses.map((c) => <div key={c.id} className="rounded-xl border border-app p-4"><div className="flex items-center justify-between"><div className="font-bold">{c.name} <span className="text-xs text-muted">({c.code})</span></div><Badge tone="gray">{c.level}</Badge></div><div className="mt-1 text-xs text-muted">{c.duration} · {c.degreeType}</div><div className="mt-3 flex flex-wrap gap-1">{departments.filter((d) => d.courseId === c.id).map((d) => <span key={d.id} className="chip">{d.name}</span>)}</div></div>)}</div>{!courses.length && <p className="mt-3 text-sm text-muted">Academic structure is being configured by the campus administration.</p>}</Card>
      <Card className="p-6"><h2 className="font-display text-xl font-bold">Campus at a glance</h2><div className="mt-4 grid grid-cols-2 gap-3">{[['Students', data.users.filter((u) => u.campusId === campus.id && u.role === 'student').length], ['Faculty', data.users.filter((u) => u.campusId === campus.id && u.role === 'faculty').length], ['Projects', data.projects.filter((p) => p.campusId === campus.id).length], ['Services', data.services.filter((s) => s.campusId === campus.id).length]].map(([l, v]) => <div key={String(l)} className="rounded-xl border border-app p-4"><div className="font-display text-2xl font-bold text-violet">{v}</div><div className="text-xs text-muted">{l}</div></div>)}</div><div className="mt-5 flex flex-wrap gap-2"><Link to="/projects" className="btn-primary !py-2">Explore projects <ArrowRight size={14} /></Link><Link to="/register" className="btn-ghost !py-2">Join this campus</Link></div></Card></div>
    {projects.length > 0 && <div className="mt-8"><h2 className="font-display text-xl font-bold">Open opportunities</h2><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} project={p} compact />)}</div></div>}
    {services.length > 0 && <div className="mt-8"><h2 className="font-display text-xl font-bold">Services from this campus</h2><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.map((s) => <ServiceCard key={s.id} service={s} />)}</div></div>}
  </div>
}

export function CampusApplyPage() {
  const { data, submitApplication } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({ institutionName: '', institutionType: INSTITUTION_TYPES[0], stateId: data.states[0]?.name || INDIAN_STATES[0], district: '', address: '', website: '', officialEmail: '', contactPerson: '', contactEmail: '', description: '', courses: 'B.Tech', departments: '', studentPopulation: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.institutionName.trim().length < 4 || !form.contactEmail.includes('@') || form.description.trim().length < 20) return setError('Enter the institution name, a valid contact email and a description of at least 20 characters.')
    const state = data.states.find((s) => s.name === form.stateId)
    submitApplication({ stateId: state?.id || 'st_telangana', institutionName: form.institutionName, institutionType: form.institutionType, district: form.district, address: form.address, website: form.website, officialEmail: form.officialEmail, contactPerson: form.contactPerson, contactEmail: form.contactEmail, logoColor: '#7965C1', bannerColor: '#A99BEA', description: form.description, courses: form.courses.split(',').map((s) => s.trim()).filter(Boolean), departments: form.departments.split(',').map((s) => s.trim()).filter(Boolean), studentPopulation: form.studentPopulation, documents: [], applicantName: form.contactPerson, applicantEmail: form.contactEmail })
    setDone(true)
  }
  if (done) return <div className="mx-auto max-w-2xl px-4 py-16"><Card className="p-8 text-center"><CheckCircle2 size={40} className="mx-auto text-emerald-500" /><h1 className="mt-4 font-display text-2xl font-extrabold">Application submitted</h1><p className="mt-2 text-sm text-muted">The assigned State Admin will review your proposal. You may be asked for additional information before approval.</p><div className="mt-6 flex flex-wrap justify-center gap-2"><Link to="/" className="btn-primary">Back home</Link><Link to="/login" className="btn-ghost">Sign in</Link></div></Card></div>
  return <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6"><div className="text-center"><Badge tone="lavender"><Building2 size={12} /> Campus onboarding</Badge><h1 className="mt-3 font-display text-3xl font-extrabold">Apply to bring your campus onboard</h1><p className="mx-auto mt-2 max-w-xl text-sm text-muted">Submit a proposal for review by the State Admin. Approved campuses get their own branded space and administrator onboarding.</p></div>
    {error && <div className="mt-5"><Alert tone="error">{error}</Alert></div>}
    <Card className="mt-8 p-6"><form onSubmit={submit} className="space-y-5"><h2 className="font-display text-lg font-bold">Institution details</h2><div className="grid gap-4 sm:grid-cols-2"><Input label="Institution name" value={form.institutionName} onChange={(e) => setForm({ ...form, institutionName: e.target.value })} /><Select label="Institution type" value={form.institutionType} onChange={(e) => setForm({ ...form, institutionType: e.target.value })}>{INSTITUTION_TYPES.map((t) => <option key={t}>{t}</option>)}</Select><Select label="State" value={form.stateId} onChange={(e) => setForm({ ...form, stateId: e.target.value })}>{data.states.map((s) => <option key={s.id}>{s.name}</option>)}</Select><Input label="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} /><Input label="Official website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://college.edu" /><Input label="Official email" value={form.officialEmail} onChange={(e) => setForm({ ...form, officialEmail: e.target.value })} /><Input label="Approximate student population (optional)" value={form.studentPopulation} onChange={(e) => setForm({ ...form, studentPopulation: e.target.value })} /></div><Input label="Full address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /><Textarea label="Campus description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell us about your institution and its academic community…" />
      <h2 className="font-display text-lg font-bold">Contact</h2><div className="grid gap-4 sm:grid-cols-2"><Input label="Contact person" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /><Input label="Contact email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></div>
      <h2 className="font-display text-lg font-bold">Academic structure</h2><div className="grid gap-4 sm:grid-cols-2"><Input label="Proposed courses (comma separated)" value={form.courses} onChange={(e) => setForm({ ...form, courses: e.target.value })} placeholder="B.Tech, M.Tech" /><Input label="Proposed departments (comma separated)" value={form.departments} onChange={(e) => setForm({ ...form, departments: e.target.value })} placeholder="CSE, ECE, Mechanical" /></div>
      <div className="flex items-start gap-2 rounded-xl bg-lavender/10 p-3 text-xs text-violet"><LockKeyhole size={15} className="mt-0.5 shrink-0" /> Supporting document names can be recorded in the admin review workspace. No files are uploaded in demo mode.</div>
      <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={() => navigate('/')}>Cancel</Button><Button type="submit"><ClipboardCheck size={15} /> Submit proposal</Button></div></form></Card>
  </div>
}

export function InviteAcceptPage() {
  const { token } = useParams()
  const { data, acceptInvitation } = useApp()
  const navigate = useNavigate()
  const invite = data.adminInvitations.find((i) => i.token === token)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [fullName, setFullName] = useState(invite?.fullName || '')
  const [avatar, setAvatar] = useState('')
  const [error, setError] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return setError('Invalid invitation link.')
    if (password !== confirm) return setError('Passwords do not match.')
    const res = acceptInvitation(token, password, fullName, avatar)
    if (!res.ok) return setError(res.error || 'Could not accept invitation.')
    navigate('/login', { state: { invited: true, email: invite?.email } })
  }
  const photo = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f || !f.type.startsWith('image/') || f.size > 4 * 1024 * 1024) return setError('Image must be JPG/PNG under 4 MB.'); const r = new FileReader(); r.onload = () => setAvatar(String(r.result)); r.readAsDataURL(f) }
  if (!invite) return <div className="mx-auto max-w-2xl px-4 py-16"><EmptyState icon={<LockKeyhole size={24} />} title="Invitation not found" description="This link is invalid or has already been used." action={<Link to="/login" className="btn-primary">Go to sign in</Link>} /></div>
  return <div className="mx-auto max-w-xl px-4 py-14 sm:px-6"><Card className="p-7"><Badge tone="sage"><ShieldCheck size={11} /> Secure invitation</Badge><h1 className="mt-3 font-display text-2xl font-extrabold">Set up your administrator account</h1><p className="mt-2 text-sm text-muted">You were invited as <b>{invite.fullName}</b> ({invite.role.replace('_', ' ')}). Establish your own password — no password was sent in the invitation.</p>
    {error && <div className="mt-4"><Alert tone="error">{error}</Alert></div>}
    <form onSubmit={submit} className="mt-6 space-y-4"><div className="flex items-center gap-4"><Avatar name={fullName || invite.fullName} src={avatar} size={64} /><label className="btn-ghost !py-2"><Upload size={15} /> Profile photo<input type="file" accept="image/*" className="hidden" onChange={photo} /></label></div><Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} /><Input label="Official email" value={invite.email} disabled /><Input label="Create password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /><Input label="Confirm password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /><div className="flex flex-wrap gap-1">{invite.permissions.map((p) => <Badge key={p} tone="lavender">{p.replace(/_/g, ' ')}</Badge>)}</div><Button type="submit" className="w-full"><CheckCircle2 size={15} /> Accept invitation</Button></form>
    <p className="mt-4 text-center text-xs text-muted">This invitation expires {new Date(invite.expiresAt).toLocaleDateString('en-IN')}.</p>
  </Card></div>
}

export function HomePageExtra() {
  return <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><div className="grid gap-6 lg:grid-cols-2"><Card className="p-6"><Badge tone="lavender"><GraduationCap size={11} /> For institutions</Badge><h2 className="mt-3 font-display text-2xl font-bold">Bring your campus onboard</h2><p className="mt-2 text-sm text-muted">Institutions submit a proposal, a State Admin reviews it, and approved campuses get a fully branded space with their own administration.</p><Link to="/campus/apply" className="btn-primary mt-5 !py-2">Apply for your campus <ArrowRight size={14} /></Link></Card><Card className="p-6"><Badge tone="sage"><Building2 size={11} /> Explore campuses</Badge><h2 className="mt-3 font-display text-2xl font-bold">Find your community</h2><p className="mt-2 text-sm text-muted">Browse approved state and campus pages with verified programmes, departments and marketplace opportunities.</p><div className="mt-5 flex flex-wrap gap-2"><Link to="/states/telangana" className="btn-ghost !py-2">Telangana campuses</Link><Link to="/campus/ace-engineering-college" className="btn-ghost !py-2">ACE Engineering College</Link></div></Card></div></div>
}

export function StudentSkillPicker({ campusId, courseId, departmentId, selected, onToggle, fallback }: {
  campusId: string; courseId: string; departmentId: string; selected: string[]; onToggle: (s: string) => void; fallback: string[]
}) {
  const { data } = useApp()
  const [query, setQuery] = useState('')
  const suggested = data.skills.filter((s) => s.active && s.recommended && s.campusId === campusId && (!courseId || s.courseId === courseId) && (!departmentId || s.departmentId === departmentId) && s.name.toLowerCase().includes(query.toLowerCase()))
  const list = suggested.length ? suggested.map((s) => s.name) : fallback.filter((s) => s.toLowerCase().includes(query.toLowerCase()))
  return <div><label className="label">Suggested skills for your course & department</label><input className="input mb-3" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search suggested skills…" /><div className="flex flex-wrap gap-1.5">{list.map((s) => <button type="button" key={s} onClick={() => onToggle(s)} className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${selected.includes(s) ? 'border-violet bg-violet text-white' : 'border-app text-muted hover:border-violet/40'}`}>{selected.includes(s) && '✓ '}{s}</button>)}</div><p className="mt-2 text-[11px] text-muted">Recommendations are managed by your department's Skills Admin. Other skills can be added later from your profile.</p></div>
}
