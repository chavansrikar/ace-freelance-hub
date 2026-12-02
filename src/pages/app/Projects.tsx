import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Send, Bookmark, CheckCircle2, XCircle, Clock, CalendarDays, BriefcaseBusiness,
  Paperclip, MessageSquare, Flag, Sparkles, Plus, Download, Upload, Users, CircleDollarSign,
  FileCheck2, AlertCircle, Eye, MoreHorizontal,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Avatar, Badge, Button, Card, EmptyState, Input, Modal, Select, StatusPill, Textarea, Tabs } from '../../components/ui'
import { InfoRow, PageHeader, ProjectCard, ProjectStatusTracker } from '../../components/shared'
import { DEPARTMENTS, PROJECT_CATEGORIES, SKILLS } from '../../lib/constants'
import { daysUntil, formatCurrency, formatDate, timeAgo, uid } from '../../lib/utils'
import type { Project, Proposal, ProjectStatus } from '../../types'

function Gate({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp()
  if (currentUser?.verification !== 'verified') return <EmptyState icon={<AlertCircle size={24} />} title="Verification required" description="Your campus administrator needs to verify your account before you can post work or submit proposals." action={<Link to="/app/profile" className="btn-primary">View verification status</Link>} />
  return <>{children}</>
}

export function PostProject() {
  const { currentUser, addProject, notify, logActivity, data } = useApp()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(PROJECT_CATEGORIES[0])
  const [skills, setSkills] = useState<string[]>([])
  const [budget, setBudget] = useState('')
  const [paymentType, setPaymentType] = useState<'fixed' | 'hourly'>('fixed')
  const [deadline, setDeadline] = useState('')
  const [deliverables, setDeliverables] = useState('')
  const [attachments, setAttachments] = useState<string[]>([])
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return
    if (title.trim().length < 8) return setError('Please write a descriptive title (at least 8 characters).')
    if (description.trim().length < 30) return setError('Please describe the work in at least 30 characters.')
    if (!budget || Number(budget) <= 0) return setError('Enter a valid budget.')
    if (!deadline) return setError('Choose a deadline.')
    const project: Project = {
      id: uid('prj'), campusId: currentUser.campusId, ownerId: currentUser.id, title: title.trim(),
      description: description.trim(), category, skills, budget: Number(budget), paymentType,
      deadline: new Date(deadline).toISOString(), status: 'open', publishedAt: new Date().toISOString(),
      deliverables: deliverables.split('\n').map((s) => s.trim()).filter(Boolean),
      isQuickTask: false, attachments,
    }
    addProject(project)
    logActivity('Published project', project.title)
    data.users.filter((u) => u.campusId === currentUser.campusId && u.role !== 'campus_admin' && u.id !== currentUser.id).slice(0, 5).forEach((u) => notify(u.id, 'New project on campus', project.title, 'info', `/projects/${project.id}`))
    navigate(`/projects/${project.id}`)
  }

  return <Gate><div className="mx-auto max-w-4xl">
    <PageHeader eyebrow="New opportunity" title="Post a project" subtitle="Describe the work clearly so the right campus freelancers can find you." />
    <form onSubmit={submit} className="space-y-5">
      {error && <Alert tone="error">{error}</Alert>}
      <Card className="p-6"><h2 className="font-display text-lg font-bold">The brief</h2><div className="mt-4 space-y-4"><Input label="Project title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Design a presentation for my research paper" required /><Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What do you need done? Share context, audience, format and any constraints." rows={6} required /></div></Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Details</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>{PROJECT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select><Select label="Payment type" value={paymentType} onChange={(e) => setPaymentType(e.target.value as 'fixed' | 'hourly')}><option value="fixed">Fixed price</option><option value="hourly">Hourly</option></Select><Input label="Budget (INR)" type="number" min="1" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="2500" required /><Input label="Deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} min={new Date().toISOString().slice(0, 10)} required /></div>
        <div className="mt-5"><label className="label">Required skills</label><div className="flex flex-wrap gap-1.5">{SKILLS.map((s) => <button type="button" key={s} onClick={() => setSkills((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s])} className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${skills.includes(s) ? 'border-violet bg-violet text-white' : 'border-app text-muted hover:border-violet/40'}`}>{skills.includes(s) && '✓ '}{s}</button>)}</div></div>
        <div className="mt-5"><Textarea label="Expected deliverables (one per line)" value={deliverables} onChange={(e) => setDeliverables(e.target.value)} placeholder={'Editable PPTX\nPDF export'} /></div>
      </Card>
      <Card className="p-6"><h2 className="font-display text-lg font-bold">Reference files</h2><p className="mt-1 text-xs text-muted">Demo mode records the file name only — no file is uploaded to a server.</p><div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost !py-2"><Upload size={15} /> Attach files</button><input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => setAttachments((prev) => [...prev, ...Array.from(e.target.files || []).map((f) => f.name)])} />{attachments.map((a) => <span key={a} className="chip"><Paperclip size={11} /> {a}</span>)}</div></Card>
      <div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={() => navigate('/app/dashboard')}>Cancel</Button><Button type="submit">Publish project <ArrowRight size={15} /></Button></div>
    </form>
  </div></Gate>
}

export function MyProjects() {
  const { currentUser, data, updateProject, notify } = useApp()
  const [tab, setTab] = useState('all')
  const mine = data.projects.filter((p) => p.ownerId === currentUser?.id)
  const filtered = tab === 'all' ? mine : mine.filter((p) => p.status === tab)
  const setStatus = (p: Project, status: ProjectStatus) => {
    updateProject(p.id, { status })
    const accepted = data.proposals.find((pr) => pr.id === p.selectedProposalId)
    if (accepted && status === 'in_progress') notify(accepted.freelancerId, 'Project started', `${p.title} is now in progress.`, 'success', `/projects/${p.id}`)
    if (accepted && status === 'completed') notify(accepted.freelancerId, 'Project completed', `${p.title} was marked complete.`, 'success', `/projects/${p.id}`)
  }
  return <div className="mx-auto max-w-6xl"><PageHeader eyebrow="Manage" title="My projects" subtitle="Projects you posted and the proposals you received." actions={<Link to="/app/post-project" className="btn-primary !py-2"><Plus size={15} /> Post project</Link>} />
    <Card className="mb-5 overflow-hidden"><Tabs active={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All', count: mine.length }, ...['open', 'in_progress', 'submitted', 'completed'].map((s) => ({ id: s, label: s.replace(/_/g, ' ') }))]} /></Card>
    {filtered.length ? <div className="grid gap-4">{filtered.map((p) => {
      const proposals = data.proposals.filter((pr) => pr.projectId === p.id)
      return <Card key={p.id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><StatusPill status={p.status} />{p.isQuickTask && <Badge tone="blush"><Sparkles size={11} /> Quick Task</Badge>}</div><Link to={`/projects/${p.id}`} className="mt-3 block font-display text-lg font-bold hover:text-violet">{p.title}</Link><div className="mt-1 text-xs text-muted">Posted {timeAgo(p.publishedAt)} · Deadline {formatDate(p.deadline)}</div></div><div className="text-right"><div className="font-display text-lg font-bold text-violet">{formatCurrency(p.budget)}</div><div className="text-[11px] text-muted">{proposals.length} proposals</div></div></div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-app pt-4"><Link to={`/projects/${p.id}`} className="btn-ghost !py-2 !text-xs"><Eye size={14} /> View & review</Link>{p.status !== 'completed' && p.status !== 'cancelled' && <Select className="!w-auto !py-1.5 !text-xs" label="" value={p.status} onChange={(e) => setStatus(p, e.target.value as ProjectStatus)}><option value="open">Open</option><option value="proposal_received">Proposal received</option><option value="in_progress">In progress</option><option value="submitted">Submitted</option><option value="revision_requested">Revision requested</option><option value="completed">Completed</option></Select>}</div>
      </Card>
    })}</div> : <EmptyState icon={<BriefcaseBusinessIcon />} title="No projects here" description="Post a project to start receiving proposals from campus talent." action={<Link to="/app/post-project" className="btn-primary">Post project</Link>} />}
  </div>
}
function BriefcaseBusinessIcon() { return <BriefcaseBusiness size={24} /> }

export function MyProposals() {
  const { currentUser, data } = useApp()
  const [tab, setTab] = useState('all')
  const mine = data.proposals.filter((p) => p.freelancerId === currentUser?.id)
  const filtered = tab === 'all' ? mine : mine.filter((p) => p.status === tab)
  return <div className="mx-auto max-w-6xl"><PageHeader eyebrow="My work" title="My proposals" subtitle="Track the work you have applied for." actions={<Link to="/app/projects" className="btn-primary !py-2">Find more projects</Link>} />
    <Card className="mb-5 overflow-hidden"><Tabs active={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All', count: mine.length }, ...['pending', 'shortlisted', 'accepted', 'rejected'].map((s) => ({ id: s, label: s }))]} /></Card>
    {filtered.length ? <div className="grid gap-4">{filtered.map((pr) => { const p = data.projects.find((x) => x.id === pr.projectId); return <Card key={pr.id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><StatusPill status={pr.status} /><span className="text-[11px] text-muted">Applied {timeAgo(pr.submittedAt)}</span></div><Link to={`/projects/${pr.projectId}`} className="mt-2 block font-display font-bold hover:text-violet">{p?.title || 'Project'}</Link><p className="mt-1 line-clamp-2 text-sm text-muted">{pr.coverMessage}</p></div><div className="text-right"><div className="font-display font-bold text-violet">{formatCurrency(pr.price)}</div><div className="text-[11px] text-muted">{pr.deliveryDays} days</div></div></div></Card> })}</div> : <EmptyState icon={<Send size={24} />} title="No proposals yet" description="Browse open projects and send your first proposal." action={<Link to="/app/projects" className="btn-primary">Explore projects</Link>} />}
  </div>
}

export function SavedProjects() {
  const { currentUser, data } = useApp()
  const saved = data.savedProjects.filter((s) => s.userId === currentUser?.id).map((s) => data.projects.find((p) => p.id === s.projectId)).filter(Boolean) as Project[]
  return <div className="mx-auto max-w-6xl"><PageHeader eyebrow="Your list" title="Saved projects" subtitle="Opportunities you bookmarked for later." />{saved.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{saved.map((p) => <ProjectCard key={p.id} project={p} />)}</div> : <EmptyState icon={<Bookmark size={24} />} title="Nothing saved yet" description="Use the bookmark icon on any project to keep it here." action={<Link to="/app/projects" className="btn-primary">Explore projects</Link>} />}</div>
}

export function SubmitProposal() {
  const { id } = useParams()
  const { currentUser, data, addProposal, notify, logActivity } = useApp()
  const navigate = useNavigate()
  const project = data.projects.find((p) => p.id === id)
  const [cover, setCover] = useState('')
  const [price, setPrice] = useState(project ? String(project.budget) : '')
  const [days, setDays] = useState('7')
  const [portfolio, setPortfolio] = useState(currentUser?.portfolio[0]?.link || currentUser?.github || '')
  const [details, setDetails] = useState('')
  const [error, setError] = useState('')
  if (!project) return <EmptyState icon={<AlertCircle size={24} />} title="Project not found" description="This project may have been removed." />
  const duplicate = data.proposals.some((p) => p.projectId === project.id && p.freelancerId === currentUser?.id)
  const isOwner = project.ownerId === currentUser?.id
  if (isOwner) return <EmptyState icon={<AlertCircle size={24} />} title="This is your project" description="You cannot submit a proposal to your own project." />
  if (duplicate) return <EmptyState icon={<CheckCircle2 size={24} />} title="You already applied" description="You have one active proposal for this project. The owner will review it shortly." action={<Link to="/app/my-proposals" className="btn-primary">View my proposals</Link>} />

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (currentUser?.verification !== 'verified') return setError('Your account must be verified before you can apply.')
    if (cover.trim().length < 30) return setError('Write a cover message of at least 30 characters.')
    if (!price || Number(price) <= 0) return setError('Enter a valid proposed price.')
    const proposal: Proposal = {
      id: uid('prop'), campusId: project.campusId, projectId: project.id, freelancerId: currentUser.id,
      coverMessage: cover.trim(), price: Number(price), deliveryDays: Number(days),
      portfolioLink: portfolio, details, status: 'pending', submittedAt: new Date().toISOString(),
    }
    addProposal(proposal)
    updateStatusOnProposal(project)
    notify(project.ownerId, 'New proposal received', `${currentUser.fullName} applied to ${project.title}.`, 'info', `/projects/${project.id}`)
    logActivity('Submitted proposal', project.title)
    navigate(`/projects/${project.id}`)
  }
  const updateStatusOnProposal = (p: Project) => { /* status advanced by owner in project details */ void p }

  return <div className="mx-auto max-w-3xl"><PageHeader eyebrow="Apply" title="Submit a proposal" subtitle={`Your application for “${project.title}”.`} />
    {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}
    <Card className="p-6"><div className="mb-6 flex items-center gap-3 rounded-xl bg-lavender/10 p-4"><span className="font-display text-xl font-extrabold text-violet">{formatCurrency(project.budget)}</span><span className="text-xs text-muted">Client budget · {project.skills.join(', ')}</span></div>
      <form onSubmit={submit} className="space-y-4"><Textarea label="Cover message" value={cover} onChange={(e) => setCover(e.target.value)} placeholder="Explain how you would approach this work and why you are a good fit…" rows={6} required /><div className="grid gap-4 sm:grid-cols-2"><Input label="Your price (INR)" type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} required /><Input label="Estimated delivery (days)" type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} required /></div><Input label="Relevant portfolio link" value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="github.com/… or a drive link" /><Textarea label="Additional details (optional)" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Anything else the client should know…" /><div className="flex justify-end gap-3"><Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button><Button type="submit"><Send size={15} /> Send proposal</Button></div></form>
    </Card>
  </div>
}

export function ProjectDetails() {
  const { id } = useParams()
  const { currentUser, data, toggleSaved, updateProject, updateProposal, notify, addReport, startConversation, addDeliverable, updateDeliverable } = useApp()
  const navigate = useNavigate()
  const [convOpen, setConvOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [deliverableOpen, setDeliverableOpen] = useState(false)
  const [deliverableTitle, setDeliverableTitle] = useState('')
  const [deliverableNote, setDeliverableNote] = useState('')
  const [deliverableFile, setDeliverableFile] = useState('')
  const project = data.projects.find((p) => p.id === id)
  if (!project) return <EmptyState icon={<AlertCircle size={24} />} title="Project not found" description="It may have been removed or belongs to another campus." action={<Link to="/projects" className="btn-primary">Browse projects</Link>} />
  const owner = data.users.find((u) => u.id === project.ownerId)
  const proposals = data.proposals.filter((p) => p.projectId === project.id)
  const isOwner = currentUser?.id === project.ownerId
  const myProposal = proposals.find((p) => p.freelancerId === currentUser?.id)
  const accepted = proposals.find((p) => p.id === project.selectedProposalId)
  const freelancer = accepted ? data.users.find((u) => u.id === accepted.freelancerId) : undefined
  const saved = currentUser && data.savedProjects.some((s) => s.userId === currentUser.id && s.projectId === project.id)
  const conversation = currentUser && data.conversations.find((c) => c.projectId === project.id && c.memberIds.includes(currentUser.id))
  const messages = conversation ? data.messages.filter((m) => m.conversationId === conversation.id) : []
  const deliverables = data.deliverables.filter((d) => d.projectId === project.id)
  const similar = data.projects.filter((p) => p.campusId === project.campusId && p.id !== project.id && p.status === 'open' && p.category === project.category).slice(0, 3)

  const decide = (proposal: Proposal, status: Proposal['status']) => {
    updateProposal(proposal.id, { status })
    if (status === 'accepted') {
      updateProject(project.id, { status: 'proposal_received', selectedProposalId: proposal.id })
      notify(proposal.freelancerId, 'Proposal accepted', `Your proposal for ${project.title} was accepted.`, 'success', `/projects/${project.id}`)
      const convId = startConversation(proposal.freelancerId, project.id)
      if (convId) navigate(`/app/messages?c=${convId}`)
    } else notify(proposal.freelancerId, 'Proposal update', `Your proposal for ${project.title} is now ${status}.`, status === 'rejected' ? 'warning' : 'info')
  }
  const send = (e: React.FormEvent) => { e.preventDefault(); if (conversation && message.trim()) { /* handled in messages page via context */ navigate(`/app/messages?c=${conversation.id}`) } }

  return <div className="mx-auto max-w-6xl">
    <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-violet"><ArrowLeft size={15} /> Back</button>
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card className="p-6"><div className="flex flex-wrap items-center gap-2"><StatusPill status={project.status} /><Badge tone={project.isQuickTask ? 'blush' : 'lavender'}>{project.isQuickTask ? <><Sparkles size={11} /> Quick Task</> : project.category}</Badge></div>
          <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight sm:text-3xl">{project.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted"><span className="inline-flex items-center gap-1"><Clock size={13} /> {timeAgo(project.publishedAt)}</span><span className="inline-flex items-center gap-1"><CalendarDays size={13} /> Due {formatDate(project.deadline)} ({daysUntil(project.deadline)}d)</span><span className="inline-flex items-center gap-1"><Users size={13} /> {proposals.length} proposals</span></div>
          <div className="mt-6"><h3 className="text-sm font-bold">About the work</h3><p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{project.description}</p></div>
          {project.deliverables.length > 0 && <div className="mt-6"><h3 className="text-sm font-bold">Expected deliverables</h3><ul className="mt-2 space-y-1.5">{project.deliverables.map((d) => <li key={d} className="flex items-start gap-2 text-sm text-muted"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-500" />{d}</li>)}</ul></div>}
          <div className="mt-6"><h3 className="text-sm font-bold">Skills required</h3><div className="mt-2 flex flex-wrap gap-1.5">{project.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div></div>
          {project.attachments.length > 0 && <div className="mt-6"><h3 className="text-sm font-bold">Attachments</h3><div className="mt-2 flex flex-wrap gap-2">{project.attachments.map((a) => <span key={a} className="inline-flex items-center gap-1 rounded-lg border border-app px-3 py-1.5 text-xs text-muted"><Paperclip size={12} /> {a}</span>)}</div></div>}
          <div className="mt-6 border-t border-app pt-5"><ProjectStatusTracker status={project.status} /></div>
        </Card>

        {(isOwner || accepted?.freelancerId === currentUser?.id) && <Card className="p-6"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-lg font-bold">Project workspace</h2><Badge tone="sage"><FileCheck2 size={12} /> {deliverables.length} deliverables</Badge></div>
          <div className="space-y-3">{deliverables.map((d) => <div key={d.id} className="rounded-xl border border-app p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><div className="text-sm font-bold">{d.title}</div><div className="mt-0.5 text-xs text-muted">{d.note || 'No note'} · {timeAgo(d.submittedAt)}</div></div><StatusPill status={d.status} /></div><div className="mt-3 flex items-center gap-2 text-xs text-muted"><Paperclip size={13} /> {d.fileName}</div>{isOwner && d.status !== 'approved' && <div className="mt-3 flex gap-2"><Button size="sm" variant="soft" onClick={() => updateDeliverable(d.id, 'revision_requested')}>Request revision</Button><Button size="sm" onClick={() => { updateDeliverable(d.id, 'approved'); updateProject(project.id, { status: 'completed' }); notify(d.freelancerId, 'Deliverable approved', `${d.title} was approved.`, 'success', `/projects/${project.id}`) }}><CheckCircle2 size={14} /> Approve</Button></div>}</div>)}</div>
          {accepted?.freelancerId === currentUser?.id && project.status !== 'completed' && <Button size="sm" className="mt-4" onClick={() => setDeliverableOpen(true)}><Upload size={14} /> Submit deliverable</Button>}
          {isOwner && accepted && project.status !== 'completed' && <div className="mt-4 flex flex-wrap gap-2">{(['proposal_received', 'in_progress', 'submitted', 'revision_requested', 'completed'] as ProjectStatus[]).map((s) => <button key={s} onClick={() => updateProject(project.id, { status: s })} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize ${project.status === s ? 'border-violet bg-violet text-white' : 'border-app text-muted hover:border-violet/40'}`}>{s.replace(/_/g, ' ')}</button>)}</div>}
        </Card>}

        {isOwner && <Card className="p-6"><h2 className="font-display text-lg font-bold">Proposals ({proposals.length})</h2>{proposals.length ? <div className="mt-4 space-y-3">{proposals.map((pr) => { const fl = data.users.find((u) => u.id === pr.freelancerId); return <div key={pr.id} className="rounded-xl border border-app p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><Avatar name={fl?.fullName || 'Member'} src={fl?.avatar} size={40} /><div><Link to={`/freelancers/${pr.freelancerId}`} className="text-sm font-bold hover:text-violet">{fl?.fullName}</Link><div className="text-xs text-muted">{fl?.designation || fl?.department} · {pr.deliveryDays}d delivery</div></div></div><div className="text-right"><div className="font-display font-bold text-violet">{formatCurrency(pr.price)}</div><StatusPill status={pr.status} /></div></div><p className="mt-3 text-sm text-muted">{pr.coverMessage}</p>{pr.portfolioLink && <a href={pr.portfolioLink} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-violet">Portfolio <ArrowRight size={12} /></a>}
            {pr.status !== 'accepted' && pr.status !== 'rejected' && <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="soft" onClick={() => decide(pr, 'shortlisted')}>Shortlist</Button><Button size="sm" onClick={() => decide(pr, 'accepted')}><CheckCircle2 size={13} /> Accept</Button><Button size="sm" variant="ghost" onClick={() => decide(pr, 'rejected')}><XCircle size={13} /> Reject</Button></div>}
          </div> })}</div> : <p className="mt-4 text-sm text-muted">No proposals yet. They will appear here as freelancers apply.</p>}</Card>}

        {similar.length > 0 && <div><h2 className="mb-3 font-display text-lg font-bold">Similar projects</h2><div className="grid gap-4 sm:grid-cols-2">{similar.map((p) => <ProjectCard key={p.id} project={p} compact />)}</div></div>}
      </div>

      <div className="space-y-5">
        <Card className="p-6"><div className="font-display text-3xl font-extrabold text-violet">{formatCurrency(project.budget)}</div><div className="text-xs text-muted">{project.paymentType === 'fixed' ? 'Fixed-price budget' : 'Hourly rate'} · V1 has no payments</div>
          <div className="mt-5 space-y-1"><InfoRow icon={<CalendarDays size={16} />} label="Deadline" value={formatDate(project.deadline)} /><InfoRow icon={<Users size={16} />} label="Category" value={project.category} /><InfoRow icon={<CircleDollarSign size={16} />} label="Campus" value={data.campuses.find((c) => c.id === project.campusId)?.name || '—'} /></div>
          <div className="mt-5 flex flex-col gap-2">
            {!isOwner && !currentUser && <Button onClick={() => navigate('/login', { state: { from: `/projects/${project.id}` } })}><Send size={15} /> Sign in to apply</Button>}
            {!isOwner && currentUser?.verification === 'verified' && !myProposal && <Button onClick={() => navigate(`/projects/${project.id}/apply`)}><Send size={15} /> Apply for project</Button>}
            {!isOwner && currentUser && currentUser.verification !== 'verified' && <Button disabled>Verification required</Button>}
            {myProposal && <Button variant="soft" onClick={() => navigate('/app/my-proposals')}><CheckCircle2 size={15} /> Proposal submitted</Button>}
            <Button variant="ghost" onClick={() => currentUser ? toggleSaved(project.id) : navigate('/login')}><Bookmark size={15} className={saved ? 'fill-violet text-violet' : ''} /> {saved ? 'Saved' : 'Save project'}</Button>
            {!isOwner && <Button variant="ghost" onClick={() => { if (!currentUser) return navigate('/login'); const cid = startConversation(project.ownerId, project.id); if (cid) navigate(`/app/messages?c=${cid}`) }}><MessageSquare size={15} /> Message owner</Button>}
            {conversation && <Button variant="ghost" onClick={() => navigate(`/app/messages?c=${conversation.id}`)}><MessageSquare size={15} /> Open project chat</Button>}
          </div>
        </Card>
        <Card className="p-5"><h3 className="mb-3 text-sm font-bold">Posted by</h3><div className="flex items-center gap-3"><Avatar name={owner?.fullName || 'Member'} src={owner?.avatar} size={44} /><div><Link to={`/freelancers/${owner?.id}`} className="text-sm font-bold hover:text-violet">{owner?.fullName}</Link><div className="text-xs text-muted">{owner?.designation || owner?.department}</div></div></div><p className="mt-3 text-xs text-muted">{owner?.bio || 'Campus member.'}</p></Card>
        {accepted && freelancer && <Card className="p-5"><h3 className="mb-3 text-sm font-bold">Selected freelancer</h3><div className="flex items-center gap-3"><Avatar name={freelancer.fullName} src={freelancer.avatar} size={40} /><div className="text-sm font-bold">{freelancer.fullName}</div></div></Card>}
        {currentUser && !isOwner && <button onClick={() => setReportOpen(true)} className="inline-flex items-center gap-1 text-xs text-muted hover:text-rose-600"><Flag size={13} /> Report this listing</button>}
      </div>
    </div>

    <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report listing"><Textarea label="Why are you reporting this?" value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="Describe the issue…" /><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setReportOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => { if (currentUser && reportReason.trim()) { addReport({ id: uid('rep'), campusId: project.campusId, reporterId: currentUser.id, targetType: 'project', targetId: project.id, reason: reportReason, status: 'open', createdAt: new Date().toISOString() }); setReportOpen(false); setReportReason('') } }}>Submit report</Button></div></Modal>
    <Modal open={deliverableOpen} onClose={() => setDeliverableOpen(false)} title="Submit deliverable"><div className="space-y-4"><Input label="Title" value={deliverableTitle} onChange={(e) => setDeliverableTitle(e.target.value)} placeholder="Final deck" /><Textarea label="Note" value={deliverableNote} onChange={(e) => setDeliverableNote(e.target.value)} placeholder="What is included…" /><Input label="File name (demo)" value={deliverableFile} onChange={(e) => setDeliverableFile(e.target.value)} placeholder="final_deck.pdf" /></div><div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setDeliverableOpen(false)}>Cancel</Button><Button onClick={() => { if (currentUser && deliverableTitle.trim()) { addDeliverable({ id: uid('del'), campusId: project.campusId, projectId: project.id, freelancerId: currentUser.id, title: deliverableTitle, note: deliverableNote, fileName: deliverableFile || 'deliverable.pdf', submittedAt: new Date().toISOString(), status: 'submitted' }); updateProject(project.id, { status: 'submitted' }); notify(project.ownerId, 'Deliverable submitted', `${deliverableTitle} is ready for review.`, 'info', `/projects/${project.id}`); setDeliverableOpen(false) } }}>Submit</Button></div></Modal>
    <Modal open={convOpen} onClose={() => setConvOpen(false)} title="Message the client"><form onSubmit={send}><Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write a message…" /><div className="mt-3 flex justify-end"><Button type="submit">Send & open inbox</Button></div></form></Modal>
  </div>
}
