import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Pencil, Upload, Trash2, Github, Linkedin, Mail, Phone, MapPin, GraduationCap,
  BriefcaseBusiness, Star, CheckCircle2, AlertCircle, ExternalLink, Plus, Sparkles,
  Globe, Lock, Users, FolderOpen, ShieldCheck, ArrowRight,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Avatar, Badge, Button, Card, EmptyState, Input, Modal, Progress, Rating, Select, StatusPill, Textarea } from '../../components/ui'
import { InfoRow, PageHeader, ServiceCard } from '../../components/shared'
import { DEPARTMENTS, SKILLS } from '../../lib/constants'
import { formatDate, uid } from '../../lib/utils'
import type { User } from '../../types'

function VerificationCard() {
  const { currentUser } = useApp()
  const v = currentUser?.verification
  const tone = v === 'verified' ? 'success' : v === 'suspended' ? 'error' : 'warning'
  const text = {
    verified: 'Your campus account is verified. You can post work, apply to projects and publish services.',
    pending: 'Your account is awaiting campus administrator approval. Verification is required to post or apply.',
    rejected: 'Your verification was not approved. Update your details and contact your campus administrator.',
    suspended: 'Your account is suspended. Contact your campus administrator for assistance.',
  }[v || 'pending']
  return <Alert tone={tone}><span className="inline-flex items-start gap-2">{v === 'verified' ? <ShieldCheck size={16} className="mt-0.5" /> : <AlertCircle size={16} className="mt-0.5" />}<span><b>{v?.toUpperCase()} · </b>{text}</span></span></Alert>
}

export function MyProfile() {
  const { currentUser, data, currentCampus } = useApp()
  if (!currentUser) return null
  const reviews = data.reviews.filter((r) => r.revieweeId === currentUser.id)
  const services = data.services.filter((s) => s.freelancerId === currentUser.id && s.status === 'active')
  return <div className="mx-auto max-w-6xl">
    <PageHeader eyebrow="Your identity" title="My profile" subtitle="How the campus sees you." actions={<div className="flex gap-2"><Link to="/app/edit-profile" className="btn-primary !py-2"><Pencil size={15} /> Edit profile</Link><Link to="/app/portfolio" className="btn-ghost !py-2"><FolderOpen size={15} /> Portfolio</Link></div>} />
    <div className="mb-5"><VerificationCard /></div>
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="overflow-hidden lg:col-span-1"><div className="h-24 bg-gradient-to-r from-violet to-lavender" /><div className="-mt-12 px-6 pb-6"><Avatar name={currentUser.fullName} src={currentUser.avatar} size={88} className="!ring-4 !ring-[var(--surface)]" /><h2 className="mt-4 font-display text-xl font-extrabold">{currentUser.fullName}</h2><div className="text-sm text-muted">{currentUser.designation || currentUser.department}</div><div className="mt-3 flex flex-wrap gap-2"><Badge tone="lavender">{currentUser.role.replace('_', ' ')}</Badge><Badge tone="sage">{currentCampus?.name}</Badge><Badge tone="gray"><span className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${currentUser.availability === 'available' ? 'bg-emerald-500' : currentUser.availability === 'busy' ? 'bg-amber-400' : 'bg-gray-400'}`} />{currentUser.availability}</Badge></div>
        <div className="mt-5 space-y-0.5"><InfoRow icon={<GraduationCap size={16} />} label="Department" value={currentUser.department} />{(currentUser.academicYear || currentUser.graduationYear) && <InfoRow icon={<BriefcaseBusiness size={16} />} label={currentUser.graduationYear ? 'Graduated' : 'Academic year'} value={currentUser.graduationYear || currentUser.academicYear} />}<InfoRow icon={<MapPin size={16} />} label="Campus" value={currentCampus?.location || '—'} />{currentUser.email && <InfoRow icon={<Mail size={16} />} label="Email" value={currentUser.email} />}{currentUser.phone && <InfoRow icon={<Phone size={16} />} label="Phone" value={currentUser.phone} />}<InfoRow icon={currentUser.privacy === 'public' ? <Globe size={16} /> : <Lock size={16} />} label="Visibility" value={currentUser.privacy} /></div>
        <div className="mt-5 flex flex-wrap gap-2">{currentUser.github && <a href={`https://${currentUser.github}`} target="_blank" rel="noreferrer" className="btn-ghost !py-1.5 !text-xs"><Github size={14} /> GitHub</a>}{currentUser.linkedin && <a href={`https://${currentUser.linkedin}`} target="_blank" rel="noreferrer" className="btn-ghost !py-1.5 !text-xs"><Linkedin size={14} /> LinkedIn</a>}</div>
      </div></Card>
      <div className="space-y-6 lg:col-span-2">
        <Card className="p-6"><h3 className="font-display text-lg font-bold">About</h3><p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{currentUser.bio || 'Add a short bio so other campus members know what you do and how you can help.'}</p><h3 className="mt-6 font-display text-base font-bold">Skills</h3><div className="mt-2 flex flex-wrap gap-1.5">{currentUser.skills.length ? currentUser.skills.map((s) => <span key={s} className="chip">{s}</span>) : <span className="text-sm text-muted">No skills added yet.</span>}</div><div className="mt-6"><div className="flex items-center justify-between text-sm"><span className="font-semibold">Profile completion</span><span className="font-bold text-violet">{currentUser.profileCompletion}%</span></div><Progress value={currentUser.profileCompletion} className="mt-2" /></div></Card>
        <div className="grid gap-4 sm:grid-cols-3">{[
          { icon: <Star size={18} />, l: 'Rating', v: currentUser.rating ? currentUser.rating.toFixed(1) : '—' },
          { icon: <CheckCircle2 size={18} />, l: 'Completed', v: currentUser.completedProjects },
          { icon: <Sparkles size={18} />, l: 'Services', v: services.length },
        ].map((s) => <Card key={s.l} className="flex items-center gap-3 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/18 text-violet">{s.icon}</span><div><div className="font-display text-xl font-bold">{s.v}</div><div className="text-[11px] text-muted">{s.l}</div></div></Card>)}</div>
        <Card className="p-6"><div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold">Portfolio</h3><Link to="/app/portfolio" className="text-xs font-semibold text-violet">Manage <ArrowRight size={13} /></Link></div>{currentUser.portfolio.length ? <div className="mt-4 space-y-3">{currentUser.portfolio.map((p) => <div key={p.id} className="rounded-xl border border-app p-4"><div className="flex items-center justify-between"><div className="text-sm font-bold">{p.title}</div>{p.link && <a href={p.link} target="_blank" rel="noreferrer" className="text-violet"><ExternalLink size={14} /></a>}</div><p className="mt-1 text-xs text-muted">{p.description}</p></div>)}</div> : <p className="mt-3 text-sm text-muted">No portfolio items yet.</p>}</Card>
        {currentUser.experience.length > 0 && <Card className="p-6"><h3 className="font-display text-lg font-bold">Experience</h3><div className="mt-4 space-y-4">{currentUser.experience.map((e, i) => <div key={i} className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet" /><div><div className="text-sm font-bold">{e.title}</div><div className="text-xs text-muted">{e.org} · {e.period}</div></div></div>)}</div></Card>}
        <Card className="p-6"><h3 className="font-display text-lg font-bold">Reviews</h3>{reviews.length ? <div className="mt-4 space-y-4">{reviews.map((r) => <div key={r.id} className="rounded-xl border border-app p-4"><Rating value={r.rating} /><p className="mt-2 text-sm text-muted">{r.comment}</p><div className="mt-2 text-[11px] text-muted">{formatDate(r.createdAt)}</div></div>)}</div> : <p className="mt-3 text-sm text-muted">No reviews yet. Complete a project to build your reputation.</p>}</Card>
      </div>
    </div>
  </div>
}

export function EditProfile() {
  const { currentUser, updateUser, logActivity } = useApp()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState<User>(() => currentUser ? { ...currentUser } : ({} as User))
  const [error, setError] = useState('')
  if (!currentUser) return null
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))
  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Choose an image file.')
    if (file.size > 4 * 1024 * 1024) return setError('Image must be under 4 MB.')
    const reader = new FileReader(); reader.onload = () => { set({ avatar: String(reader.result) }); setError('') }; reader.readAsDataURL(file)
  }
  const save = () => {
    if (!form.fullName.trim()) return setError('Name is required.')
    const completed = Math.min(100, 40 + (form.bio ? 20 : 0) + (form.avatar ? 15 : 0) + (form.skills.length ? 15 : 0) + (form.portfolio.length ? 10 : 0))
    updateUser(currentUser.id, { ...form, profileCompletion: completed })
    logActivity('Updated profile', form.fullName)
    navigate('/app/profile')
  }
  return <div className="mx-auto max-w-4xl"><PageHeader eyebrow="Your identity" title="Edit profile" subtitle="Keep your campus profile accurate and complete." />
    {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}
    <div className="space-y-5">
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Photo & basics</h2><div className="mt-4 flex items-center gap-4"><div className="relative"><Avatar name={form.fullName} src={form.avatar} size={72} /><button onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-violet text-white"><Upload size={13} /></button><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} /></div><div><div className="text-sm font-bold">Profile photograph</div><p className="mt-1 text-xs text-muted">JPG or PNG, up to 4 MB. Shows on projects, services and your profile.</p>{form.avatar && <button onClick={() => set({ avatar: '' })} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-rose-600"><Trash2 size={12} /> Remove photo</button>}</div></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2"><Input label="Full name" value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} /><Input label="Designation" value={form.designation} onChange={(e) => set({ designation: e.target.value })} placeholder="e.g. B.Tech 3rd Year" /><Select label="Department" value={form.department} onChange={(e) => set({ department: e.target.value })}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</Select><Select label="Availability" value={form.availability} onChange={(e) => set({ availability: e.target.value as typeof form.availability })}><option value="available">Available for work</option><option value="busy">Busy</option><option value="unavailable">Not available</option></Select><Input label="Phone" value={form.phone} onChange={(e) => set({ phone: e.target.value })} /><Select label="Profile visibility" value={form.privacy} onChange={(e) => set({ privacy: e.target.value as typeof form.privacy })}><option value="campus">Campus members only</option><option value="public">Public</option><option value="private">Private</option></Select></div>
      </Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">About & skills</h2><div className="mt-4"><Textarea label="Bio" value={form.bio} onChange={(e) => set({ bio: e.target.value })} rows={4} placeholder="Tell the campus about your work and interests…" /></div><div className="mt-5"><label className="label">Skills</label><div className="flex flex-wrap gap-1.5">{SKILLS.map((s) => <button key={s} onClick={() => set({ skills: form.skills.includes(s) ? form.skills.filter((x) => x !== s) : [...form.skills, s] })} className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${form.skills.includes(s) ? 'border-violet bg-violet text-white' : 'border-app text-muted hover:border-violet/40'}`}>{form.skills.includes(s) && '✓ '}{s}</button>)}</div></div></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Links</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Input label="GitHub" value={form.github} onChange={(e) => set({ github: e.target.value })} placeholder="github.com/username" /><Input label="LinkedIn" value={form.linkedin} onChange={(e) => set({ linkedin: e.target.value })} placeholder="linkedin.com/in/username" /></div></Card>
      <div className="flex justify-end gap-3"><Button variant="ghost" onClick={() => navigate('/app/profile')}>Cancel</Button><Button onClick={save}><CheckCircle2 size={15} /> Save changes</Button></div>
    </div>
  </div>
}

export function PortfolioManager() {
  const { currentUser, updateUser } = useApp()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [link, setLink] = useState('')
  const [description, setDescription] = useState('')
  if (!currentUser) return null
  const add = () => {
    if (!title.trim()) return
    updateUser(currentUser.id, { portfolio: [...currentUser.portfolio, { id: uid('pf'), title, link, description }] })
    setTitle(''); setLink(''); setDescription(''); setOpen(false)
  }
  return <div className="mx-auto max-w-4xl"><PageHeader eyebrow="Showcase" title="Portfolio" subtitle="Add projects and work samples that prove what you can do." actions={<Button onClick={() => setOpen(true)}><Plus size={15} /> Add item</Button>} />
    {currentUser.portfolio.length ? <div className="grid gap-4 sm:grid-cols-2">{currentUser.portfolio.map((p) => <Card key={p.id} className="p-5"><div className="flex items-start justify-between gap-3"><div><div className="font-display font-bold">{p.title}</div><p className="mt-1 text-sm text-muted">{p.description}</p></div><button onClick={() => updateUser(currentUser.id, { portfolio: currentUser.portfolio.filter((x) => x.id !== p.id) })} className="text-rose-500 hover:text-rose-700"><Trash2 size={16} /></button></div>{p.link && <a href={p.link} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet">View project <ExternalLink size={12} /></a>}</Card>)}</div> : <EmptyState icon={<FolderOpen size={24} />} title="Your portfolio is empty" description="Add a project, a design or a piece of writing to show clients what you can deliver." action={<Button onClick={() => setOpen(true)}>Add your first item</Button>} />}
    <Modal open={open} onClose={() => setOpen(false)} title="Add portfolio item"><div className="space-y-4"><Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} /><Input label="Link (optional)" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" /><Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} /></div><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={add}>Add item</Button></div></Modal>
  </div>
}

export function FreelancerProfile() {
  const { id } = useParams()
  const { currentUser, data, startConversation, notify } = useApp()
  const navigate = useNavigate()
  const user = data.users.find((u) => u.id === id)
  if (!user) return <EmptyState icon={<Users size={24} />} title="Member not found" description="This profile may belong to another campus." action={<Link to="/app/freelancers" className="btn-primary">Browse members</Link>} />
  if (currentUser && user.campusId !== currentUser.campusId) return <EmptyState icon={<Lock size={24} />} title="Campus-restricted profile" description="This member belongs to a different campus and its profile is not visible here." />
  const services = data.services.filter((s) => s.freelancerId === user.id && s.status === 'active')
  const reviews = data.reviews.filter((r) => r.revieweeId === user.id)
  const completed = data.projects.filter((p) => p.status === 'completed' && data.proposals.some((pr) => pr.id === p.selectedProposalId && pr.freelancerId === user.id))
  const hire = () => {
    if (!currentUser) { navigate('/login', { state: { from: `/freelancers/${user.id}` } }); return }
    const convId = startConversation(user.id)
    if (convId) { notify(user.id, 'New collaboration request', `${currentUser.fullName} would like to work with you.`, 'info'); navigate(`/app/messages?c=${convId}`) }
  }
  return <div className="mx-auto max-w-6xl">
    <button onClick={() => navigate(-1)} className="mb-4 text-sm text-muted hover:text-violet">← Back</button>
    <div className="grid gap-6 lg:grid-cols-3"><Card className="overflow-hidden lg:col-span-1"><div className="h-24 bg-gradient-to-r from-violet to-lavender" /><div className="-mt-12 px-6 pb-6"><Avatar name={user.fullName} src={user.avatar} size={88} className="!ring-4 !ring-[var(--surface)]" /><h2 className="mt-4 font-display text-xl font-extrabold">{user.fullName}</h2><div className="text-sm text-muted">{user.designation || user.department}</div><div className="mt-3"><Rating value={user.rating} count={user.reviewsCount} /></div><div className="mt-4 flex flex-wrap gap-2"><Badge tone="lavender">{user.role}</Badge><Badge tone="sage">{data.campuses.find((c) => c.id === user.campusId)?.name}</Badge></div><div className="mt-5">{user.bio && <p className="text-sm text-muted">{user.bio}</p>}<div className="mt-4 space-y-0.5"><InfoRow icon={<GraduationCap size={16} />} label="Department" value={user.department} />{user.graduationYear && <InfoRow icon={<BriefcaseBusiness size={16} />} label="Graduated" value={user.graduationYear} />}<InfoRow icon={<MapPin size={16} />} label="Campus" value={data.campuses.find((c) => c.id === user.campusId)?.location || '—'} /></div></div><div className="mt-5 flex flex-wrap gap-2">{user.github && <a href={`https://${user.github}`} target="_blank" rel="noreferrer" className="btn-ghost !py-1.5 !text-xs"><Github size={14} /> GitHub</a>}{user.linkedin && <a href={`https://${user.linkedin}`} target="_blank" rel="noreferrer" className="btn-ghost !py-1.5 !text-xs"><Linkedin size={14} /> LinkedIn</a>}</div>{currentUser?.id !== user.id && <Button className="mt-5 w-full" onClick={hire}><Sparkles size={15} /> {currentUser ? 'Invite to collaborate' : 'Sign in to collaborate'}</Button>}</div></Card>
      <div className="space-y-6 lg:col-span-2"><Card className="p-6"><h3 className="font-display text-lg font-bold">Skills</h3><div className="mt-3 flex flex-wrap gap-1.5">{user.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div><div className="mt-6 grid grid-cols-3 gap-3">{[['Rating', user.rating ? user.rating.toFixed(1) : '—'], ['Reviews', user.reviewsCount], ['Completed', completed.length || user.completedProjects]].map(([l, v]) => <div key={l} className="rounded-xl border border-app p-3 text-center"><div className="font-display text-xl font-bold text-violet">{v}</div><div className="text-[11px] text-muted">{l}</div></div>)}</div></Card>
        {user.portfolio.length > 0 && <Card className="p-6"><h3 className="font-display text-lg font-bold">Portfolio</h3><div className="mt-3 space-y-3">{user.portfolio.map((p) => <div key={p.id} className="rounded-xl border border-app p-4"><div className="text-sm font-bold">{p.title}</div><p className="mt-1 text-xs text-muted">{p.description}</p></div>)}</div></Card>}
        <div><h3 className="mb-3 font-display text-lg font-bold">Services</h3>{services.length ? <div className="grid gap-4 sm:grid-cols-2">{services.map((s) => <ServiceCard key={s.id} service={s} />)}</div> : <Card className="p-5 text-sm text-muted">No active services right now.</Card>}</div>
        <Card className="p-6"><h3 className="font-display text-lg font-bold">Reviews</h3>{reviews.length ? <div className="mt-3 space-y-3">{reviews.map((r) => <div key={r.id} className="rounded-xl border border-app p-4"><Rating value={r.rating} /><p className="mt-1 text-sm text-muted">{r.comment}</p></div>)}</div> : <p className="mt-2 text-sm text-muted">No reviews yet.</p>}</Card>
      </div></div>
  </div>
}
