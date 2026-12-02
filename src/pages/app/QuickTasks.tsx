import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles, ArrowRight, ArrowLeft, Check, Paperclip, Presentation, NotebookPen,
  ListChecks, FlaskConical, Image as ImageIcon, ChartColumn, Zap, Clock, AlertCircle,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Badge, Button, Card, Input, Textarea } from '../../components/ui'
import { PageHeader } from '../../components/shared'
import { QUICK_TASK_TEMPLATES, SKILLS } from '../../lib/constants'
import { uid } from '../../lib/utils'
import type { Project } from '../../types'

const templateIcons: Record<string, React.ReactNode> = {
  Presentation: <Presentation size={20} />, NotebookPen: <NotebookPen size={20} />,
  ListChecks: <ListChecks size={20} />, FlaskConical: <FlaskConical size={20} />,
  Image: <ImageIcon size={20} />, ChartColumn: <ChartColumn size={20} />,
}

const STEPS = ['Template', 'Requirements', 'Skills', 'Budget', 'Files', 'Publish']

export default function QuickTasks() {
  const { currentUser, addProject, notify, logActivity, data } = useApp()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(0)
  const [templateId, setTemplateId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [budget, setBudget] = useState('')
  const [deadline, setDeadline] = useState('')
  const [deliverables, setDeliverables] = useState('')
  const [attachments, setAttachments] = useState<string[]>([])
  const [error, setError] = useState('')

  const template = QUICK_TASK_TEMPLATES.find((t) => t.id === templateId)
  const chooseTemplate = (id: string) => {
    const t = QUICK_TASK_TEMPLATES.find((x) => x.id === id)!
    setTemplateId(id); setTitle(t.title); setDescription(t.description)
    setSkills(t.skills); setBudget(String(t.budget)); setDeliverables(t.deliverables.join('\n'))
    setError(''); setStep(1)
  }

  const next = () => {
    if (step === 1 && (title.trim().length < 8 || description.trim().length < 30)) return setError('Add a title and a description of at least 30 characters.')
    if (step === 3 && (!budget || Number(budget) <= 0 || !deadline)) return setError('Enter a budget and a deadline.')
    setError(''); setStep((s) => Math.min(5, s + 1))
  }

  const publish = () => {
    if (!currentUser) return
    if (currentUser.verification !== 'verified') return setError('Your account must be verified before publishing.')
    const project: Project = {
      id: uid('prj'), campusId: currentUser.campusId, ownerId: currentUser.id,
      title: title.trim(), description: description.trim(),
      category: template?.name || 'Academic Content', skills, budget: Number(budget),
      paymentType: 'fixed', deadline: new Date(deadline).toISOString(), status: 'open',
      publishedAt: new Date().toISOString(),
      deliverables: deliverables.split('\n').map((s) => s.trim()).filter(Boolean),
      isQuickTask: true, attachments,
    }
    addProject(project); logActivity('Published Quick Task', project.title)
    data.users.filter((u) => u.campusId === currentUser.campusId && u.id !== currentUser.id && ['student', 'alumni'].includes(u.role)).slice(0, 6).forEach((u) => notify(u.id, 'New Quick Task', project.title, 'info', `/projects/${project.id}`))
    navigate(`/projects/${project.id}`)
  }

  return <div className="mx-auto max-w-5xl">
    <PageHeader eyebrow="Faculty signature feature" title="Faculty Quick Tasks" subtitle="Turn an academic to-do into a campus opportunity in under two minutes." actions={<Badge tone="blush"><Zap size={12} /> 6-step quick flow</Badge>} />
    {currentUser?.verification !== 'verified' && <div className="mb-5"><Alert tone="warning"><span className="inline-flex items-center gap-2"><AlertCircle size={15} /> Your account is {currentUser?.verification}. You can build the task now, but publishing requires campus verification.</span></Alert></div>}

    <div className="mb-6 flex items-center gap-1">{STEPS.map((s, i) => <div key={s} className="flex flex-1 items-center gap-1"><div className="flex flex-1 flex-col"><div className={`h-1.5 rounded-full transition ${i <= step ? 'bg-violet' : 'bg-[var(--muted)]/15'}`} /><span className={`mt-1.5 hidden text-[10px] font-semibold sm:block ${i === step ? 'text-violet' : 'text-muted'}`}>{s}</span></div></div>)}</div>

    {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}

    <AnimatePresence mode="wait">
      <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
        {step === 0 && <Card className="p-6"><h2 className="font-display text-lg font-bold">Step 1 — Pick a template</h2><p className="mt-1 text-sm text-muted">Start from a common academic task. You can customise everything in the next steps.</p><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{QUICK_TASK_TEMPLATES.map((t) => <button key={t.id} onClick={() => chooseTemplate(t.id)} className="group rounded-2xl border border-app p-5 text-left transition hover:-translate-y-0.5 hover:border-violet/40 hover:shadow-soft"><span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/18 text-violet">{templateIcons[t.icon] || <Sparkles size={20} />}</span><div className="text-sm font-bold">{t.name}</div><div className="mt-1 text-xs text-muted">{t.skills.join(' · ')}</div><div className="mt-3 flex items-center justify-between"><span className="text-xs font-semibold text-violet">₹{t.budget} suggested</span><ArrowRight size={15} className="text-muted transition group-hover:translate-x-1 group-hover:text-violet" /></div></button>)}</div></Card>}

        {step === 1 && <Card className="p-6"><h2 className="font-display text-lg font-bold">Step 2 — Describe the task</h2><div className="mt-4 space-y-4"><Input label="Task title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Presentation on machine learning basics" /><Textarea label="Requirements" value={description} onChange={(e) => setDescription(e.target.value)} rows={6} placeholder="Explain the topic, audience, format and any reference material…" /><Textarea label="Deliverables (one per line)" value={deliverables} onChange={(e) => setDeliverables(e.target.value)} placeholder={'Editable PPTX\nPDF export'} /></div></Card>}

        {step === 2 && <Card className="p-6"><h2 className="font-display text-lg font-bold">Step 3 — Required skills</h2><p className="mt-1 text-sm text-muted">Help the right campus freelancers find your task.</p><div className="mt-5 flex flex-wrap gap-2">{SKILLS.map((s) => <button key={s} onClick={() => setSkills((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s])} className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${skills.includes(s) ? 'border-violet bg-violet text-white' : 'border-app text-muted hover:border-violet/40'}`}>{skills.includes(s) && <Check size={12} className="mr-1 inline" />}{s}</button>)}</div><div className="mt-5 text-xs text-muted">{skills.length} skill{skills.length !== 1 && 's'} selected</div></Card>}

        {step === 3 && <Card className="p-6"><h2 className="font-display text-lg font-bold">Step 4 — Budget & deadline</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Input label="Budget (INR)" type="number" min="1" value={budget} onChange={(e) => setBudget(e.target.value)} /><Input label="Deadline" type="date" min={new Date().toISOString().slice(0, 10)} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div><div className="mt-4 flex items-center gap-2 rounded-xl bg-lavender/10 p-4 text-xs text-violet"><Clock size={16} /> Typical Quick Tasks on this campus are priced between ₹1,000 and ₹3,500.</div></Card>}

        {step === 4 && <Card className="p-6"><h2 className="font-display text-lg font-bold">Step 5 — Reference files</h2><p className="mt-1 text-sm text-muted">Attach outlines, notes or sample files. Demo mode records file names only.</p><div className="mt-4 flex flex-wrap items-center gap-3"><Button variant="ghost" onClick={() => fileRef.current?.click()}><Paperclip size={15} /> Add files</Button><input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => setAttachments((prev) => [...prev, ...Array.from(e.target.files || []).map((f) => f.name)])} />{attachments.map((a) => <span key={a} className="chip"><Paperclip size={11} /> {a}</span>)}</div><div className="mt-5 text-xs text-muted">You can publish without attachments.</div></Card>}

        {step === 5 && <Card className="p-6"><h2 className="font-display text-lg font-bold">Step 6 — Review & publish</h2><div className="mt-4 space-y-4"><div><div className="text-[11px] font-bold uppercase tracking-wide text-muted">Title</div><div className="font-display text-lg font-bold">{title}</div></div><div><div className="text-[11px] font-bold uppercase tracking-wide text-muted">Requirements</div><p className="mt-1 whitespace-pre-line text-sm text-muted">{description}</p></div><div className="grid gap-4 sm:grid-cols-3"><div><div className="text-[11px] text-muted">Category</div><div className="text-sm font-semibold">{template?.name || 'Academic Content'}</div></div><div><div className="text-[11px] text-muted">Budget</div><div className="text-sm font-semibold text-violet">₹{budget}</div></div><div><div className="text-[11px] text-muted">Deadline</div><div className="text-sm font-semibold">{deadline ? new Date(deadline).toLocaleDateString('en-IN') : '—'}</div></div></div><div><div className="text-[11px] text-muted">Skills</div><div className="mt-1 flex flex-wrap gap-1">{skills.map((s) => <span key={s} className="chip">{s}</span>)}</div></div>{deliverables && <div><div className="text-[11px] text-muted">Deliverables</div><p className="mt-1 whitespace-pre-line text-sm">{deliverables}</p></div>}</div><div className="mt-6 flex flex-wrap gap-3"><Button onClick={publish}><Zap size={15} /> Publish Quick Task</Button><Button variant="ghost" onClick={() => setStep(1)}>Edit details</Button></div></Card>}
      </motion.div>
    </AnimatePresence>

    {step < 5 && <div className="mt-5 flex items-center justify-between"><Button variant="ghost" onClick={() => (step === 0 ? navigate('/app/dashboard') : setStep(step - 1))}><ArrowLeft size={15} /> Back</Button><Button onClick={next}>Continue <ArrowRight size={15} /></Button></div>}
  </div>
}

