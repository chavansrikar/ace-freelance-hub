import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sparkles, Plus, Pause, Play, Trash2, ArrowRight, AlertCircle, Pencil } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Badge, Button, Card, EmptyState, Input, Modal, Select, StatusPill, Textarea } from '../../components/ui'
import { PageHeader } from '../../components/shared'
import { SERVICE_CATEGORIES, SKILLS } from '../../lib/constants'
import { formatCurrency, timeAgo, uid } from '../../lib/utils'
import type { Service } from '../../types'

const COVERS = ['#A99BEA', '#F4E9ED', '#DCE8DF', '#7965C1', '#C08A5E']

export function PostService() {
  const { currentUser, addService, logActivity } = useApp()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0])
  const [skills, setSkills] = useState<string[]>([])
  const [price, setPrice] = useState('')
  const [days, setDays] = useState('3')
  const [revisions, setRevisions] = useState('2')
  const [cover, setCover] = useState(COVERS[0])
  const [portfolio, setPortfolio] = useState('')
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return
    if (currentUser.verification !== 'verified') return setError('Verify your account before publishing a service.')
    if (title.trim().length < 8) return setError('Add a clear service title.')
    if (description.trim().length < 30) return setError('Describe your service in at least 30 characters.')
    if (!price || Number(price) <= 0) return setError('Enter a valid starting price.')
    const service: Service = {
      id: uid('svc'), campusId: currentUser.campusId, freelancerId: currentUser.id,
      title: title.trim(), description: description.trim(), category, skills,
      price: Number(price), deliveryDays: Number(days), revisions: Number(revisions), coverColor: cover,
      portfolio: portfolio.split('\n').map((s) => s.trim()).filter(Boolean),
      publishedAt: new Date().toISOString(), status: 'active',
    }
    addService(service); logActivity('Published service', service.title)
    navigate('/app/my-services')
  }

  return <div className="mx-auto max-w-3xl"><PageHeader eyebrow="Sell your skills" title="Offer a service" subtitle="Create a clear package with a price, delivery time and revision policy." />
    {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}
    <form onSubmit={submit} className="space-y-5">
      <Card className="p-6"><div className="space-y-4"><Input label="Service title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Professional PowerPoint design" required /><Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is included, what you need from the client, and what makes your service great…" rows={5} required /></div></Card>
      <Card className="p-6"><div className="grid gap-4 sm:grid-cols-2"><Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>{SERVICE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select><Input label="Starting price (INR)" type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} required /><Input label="Delivery time (days)" type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} /><Input label="Revisions included" type="number" min="0" value={revisions} onChange={(e) => setRevisions(e.target.value)} /></div>
        <div className="mt-5"><label className="label">Skills</label><div className="flex flex-wrap gap-1.5">{SKILLS.map((s) => <button type="button" key={s} onClick={() => setSkills((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s])} className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${skills.includes(s) ? 'border-violet bg-violet text-white' : 'border-app text-muted hover:border-violet/40'}`}>{skills.includes(s) && '✓ '}{s}</button>)}</div></div>
        <div className="mt-5"><Textarea label="Portfolio links (one per line)" value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="https://…" /></div>
      </Card>
      <Card className="p-6"><label className="label">Cover colour</label><div className="flex flex-wrap gap-3">{COVERS.map((c) => <button type="button" key={c} onClick={() => setCover(c)} className={`h-10 w-10 rounded-xl border-2 transition ${cover === c ? 'border-violet scale-110' : 'border-transparent'}`} style={{ background: c }} aria-label={`Colour ${c}`} />)}</div><div className="mt-4 flex h-24 items-center justify-center rounded-xl text-lg font-extrabold text-white/90" style={{ background: `linear-gradient(135deg, ${cover}, ${cover}99)` }}>{title || 'Your service cover'}</div></Card>
      <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={() => navigate('/app/dashboard')}>Cancel</Button><Button type="submit">Publish service <ArrowRight size={15} /></Button></div>
    </form>
  </div>
}

export function MyServices() {
  const { currentUser, data, updateService, removeCategory } = useApp()
  const navigate = useNavigate()
  const [editing, setEditing] = useState<Service | null>(null)
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [days, setDays] = useState('')
  const mine = data.services.filter((s) => s.freelancerId === currentUser?.id)
  // removeCategory is intentionally referenced to keep the admin-only action out of this scope
  void removeCategory
  const openEdit = (s: Service) => { setEditing(s); setTitle(s.title); setPrice(String(s.price)); setDays(String(s.deliveryDays)) }
  const saveEdit = () => { if (editing) { updateService(editing.id, { title, price: Number(price), deliveryDays: Number(days) }); setEditing(null) } }
  const toggle = (s: Service) => updateService(s.id, { status: s.status === 'active' ? 'paused' : 'active' })

  return <div className="mx-auto max-w-6xl"><PageHeader eyebrow="My offerings" title="My services" subtitle="Manage the packages you offer to your campus." actions={<Link to="/app/post-service" className="btn-primary !py-2"><Plus size={15} /> New service</Link>} />
    {mine.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{mine.map((s) => <Card key={s.id} className="overflow-hidden"><div className="flex h-28 items-center justify-center px-5 text-center font-display text-lg font-extrabold text-white/90" style={{ background: `linear-gradient(135deg, ${s.coverColor}, ${s.coverColor}99)` }}>{s.title}</div><div className="p-5"><div className="flex items-center justify-between"><Badge tone="sage">{s.category}</Badge><StatusPill status={s.status} /></div><p className="mt-3 line-clamp-2 text-sm text-muted">{s.description}</p><div className="mt-4 flex items-center justify-between text-xs text-muted"><span>{s.deliveryDays}d · {s.revisions} revisions</span><span className="font-display text-base font-bold text-violet">{formatCurrency(s.price)}</span></div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-app pt-4"><Button size="sm" variant="ghost" onClick={() => openEdit(s)}><Pencil size={13} /> Edit</Button><Button size="sm" variant="ghost" onClick={() => toggle(s)}>{s.status === 'active' ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Activate</>}</Button><Button size="sm" variant="ghost" onClick={() => updateService(s.id, { status: 'removed' })} className="!text-rose-600"><Trash2 size={13} /> Remove</Button></div><div className="mt-2 text-[10px] text-muted">Published {timeAgo(s.publishedAt)}</div>
    </div></Card>)}</div> : <EmptyState icon={<Sparkles size={24} />} title="No services yet" description="Package your skills into a fixed-price service so clients can hire you quickly." action={<Button onClick={() => navigate('/app/post-service')}>Offer a service</Button>} />}
    <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit service"><div className="space-y-4"><Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} /><div className="grid grid-cols-2 gap-4"><Input label="Price (INR)" type="number" value={price} onChange={(e) => setPrice(e.target.value)} /><Input label="Delivery days" type="number" value={days} onChange={(e) => setDays(e.target.value)} /></div></div><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={saveEdit}>Save changes</Button></div></Modal>
  </div>
}
