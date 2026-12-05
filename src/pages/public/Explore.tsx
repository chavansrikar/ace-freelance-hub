import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, Sparkles, Users, BriefcaseBusiness } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Button, Card, EmptyState, Select, Badge } from '../../components/ui'
import { FreelancerCard, ProjectCard, ServiceCard, PageHeader } from '../../components/shared'
import { PROJECT_CATEGORIES, SERVICE_CATEGORIES, SKILLS } from '../../lib/constants'
import { PRIMARY_CAMPUS_ID } from '../../data/seed'

function FilterBar({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return <Card className="mb-6 p-4"><div className="flex flex-wrap items-end gap-3">{children}<div className="ml-auto"><Button variant="ghost" size="sm" onClick={onClear}><X size={14} /> Clear</Button></div></div></Card>
}

export function ExploreProjects() {
  const { data, currentUser, recordDemandEvent } = useApp()
  const [params] = useSearchParams()
  const campusId = currentUser?.campusId || PRIMARY_CAMPUS_ID
  const [q, setQ] = useState(params.get('q') || '')
  const [category, setCategory] = useState(params.get('category') || '')
  const [skill, setSkill] = useState('')
  const [budget, setBudget] = useState('')
  const [status, setStatus] = useState('open')
  const [sort, setSort] = useState('newest')

  const results = useMemo(() => {
    let list = data.projects.filter((p) => p.campusId === campusId && p.status !== 'cancelled')
    if (status) list = list.filter((p) => p.status === status)
    else list = list.filter((p) => p.status === 'open')
    if (q) { const s = q.toLowerCase(); list = list.filter((p) => p.title.toLowerCase().includes(s) || p.description.toLowerCase().includes(s) || p.skills.some((k) => k.toLowerCase().includes(s))) }
    if (category) list = list.filter((p) => p.category === category || (category === 'Presentations' && p.category === 'Presentation Design'))
    if (skill) list = list.filter((p) => p.skills.includes(skill))
    if (budget) list = list.filter((p) => p.budget <= Number(budget))
    return [...list].sort((a, b) => sort === 'budget' ? b.budget - a.budget : new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
  }, [data.projects, campusId, q, category, skill, budget, status, sort])

  const clear = () => { setQ(''); setCategory(''); setSkill(''); setBudget(''); setStatus('open'); setSort('newest') }
  const runSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!q.trim()) return
    const scopeCampus = data.campuses.find((c) => c.id === campusId)
    recordDemandEvent(q, 'project', results.length, currentUser ? { stateId: scopeCampus?.stateId, campusId: currentUser.campusId } : {}, { category, skill, budget, status })
  }

  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
    <PageHeader eyebrow="Marketplace" title="Explore projects" subtitle="Find work posted by verified members of your campus community." />
    <form onSubmit={runSearch} className="mb-6 flex items-center gap-2 rounded-2xl surface px-4 py-3 shadow-soft"><Search size={19} className="text-violet" /><input value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent text-sm outline-none placeholder:text-muted" placeholder="Search by title, keyword or skill…" /><Badge tone="sage">{results.length} results</Badge><Button type="submit" size="sm">Search</Button></form>
    <FilterBar onClear={clear}>
      <div className="min-w-[180px] flex-1"><Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{PROJECT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></div>
      <div className="min-w-[150px] flex-1"><Select label="Skill" value={skill} onChange={(e) => setSkill(e.target.value)}><option value="">Any skill</option>{SKILLS.map((s) => <option key={s}>{s}</option>)}</Select></div>
      <div className="min-w-[140px] flex-1"><Select label="Max budget" value={budget} onChange={(e) => setBudget(e.target.value)}><option value="">Any budget</option><option value="2000">Up to ₹2,000</option><option value="5000">Up to ₹5,000</option><option value="10000">Up to ₹10,000</option><option value="25000">Up to ₹25,000</option></Select></div>
      <div className="min-w-[150px] flex-1"><Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="open">Open</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="">All</option></Select></div>
      <div className="min-w-[150px] flex-1"><Select label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Newest first</option><option value="budget">Highest budget</option></Select></div>
    </FilterBar>
    {results.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{results.map((p) => <ProjectCard key={p.id} project={p} />)}</div> : <EmptyState icon={<BriefcaseBusiness size={24} />} title="No projects match your filters" description="Try a different keyword or clear your filters to see everything available on your campus." action={<Button onClick={clear}>Clear filters</Button>} />}
  </div>
}

export function ExploreFreelancers() {
  const { data, currentUser, recordDemandEvent } = useApp()
  const campusId = currentUser?.campusId || PRIMARY_CAMPUS_ID
  const scopeCampus = data.campuses.find((c) => c.id === campusId)
  const [q, setQ] = useState('')
  const [skill, setSkill] = useState('')
  const [role, setRole] = useState('')
  const results = useMemo(() => {
    let list = data.users.filter((u) => u.campusId === campusId && ['student', 'alumni', 'faculty'].includes(u.role) && u.verification === 'verified')
    if (q) { const s = q.toLowerCase(); list = list.filter((u) => u.fullName.toLowerCase().includes(s) || u.bio.toLowerCase().includes(s) || u.skills.some((k) => k.toLowerCase().includes(s))) }
    if (skill) list = list.filter((u) => u.skills.includes(skill))
    if (role) list = list.filter((u) => u.role === role)
    return list
  }, [data.users, campusId, q, skill, role])
  const runSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!q.trim()) return
    recordDemandEvent(q, 'freelancer', results.length,
      currentUser ? { stateId: scopeCampus?.stateId, campusId: currentUser.campusId, departmentId: currentUser.departmentId } : {},
      { skill, role })
  }
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
    <PageHeader eyebrow="People" title="Find campus talent" subtitle="Browse verified students, faculty and alumni ready to collaborate." />
    <form onSubmit={runSearch} className="mb-6 flex items-center gap-2 rounded-2xl surface px-4 py-3 shadow-soft"><Search size={19} className="text-violet" /><input value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent text-sm outline-none placeholder:text-muted" placeholder="Search people by name, bio or skill…" /><Badge tone="sage">{results.length} members</Badge><Button type="submit" size="sm">Search</Button></form>
    <FilterBar onClear={() => { setQ(''); setSkill(''); setRole('') }}>
      <div className="min-w-[180px] flex-1"><Select label="Skill" value={skill} onChange={(e) => setSkill(e.target.value)}><option value="">Any skill</option>{SKILLS.map((s) => <option key={s}>{s}</option>)}</Select></div>
      <div className="min-w-[160px] flex-1"><Select label="Community" value={role} onChange={(e) => setRole(e.target.value)}><option value="">Everyone</option><option value="student">Students</option><option value="faculty">Faculty</option><option value="alumni">Alumni</option></Select></div>
    </FilterBar>
    {results.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{results.map((u) => <FreelancerCard key={u.id} user={u} />)}</div> : <EmptyState icon={<Users size={24} />} title="No matching freelancers found yet" description="Your search helps us understand the skills this campus needs. Try a related skill, adjust your filters, or post a project so the right talent can find you." action={<div className="flex flex-wrap justify-center gap-2"><Link to="/app/post-project" className="btn-primary">Post a project</Link><Link to="/services" className="btn-ghost">Browse services</Link></div>} />}
  </div>
}

export function ExploreServices() {
  const { data, currentUser, recordDemandEvent } = useApp()
  const campusId = currentUser?.campusId || PRIMARY_CAMPUS_ID
  const scopeCampus = data.campuses.find((c) => c.id === campusId)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const results = useMemo(() => {
    let list = data.services.filter((s) => s.campusId === campusId && s.status === 'active')
    if (q) { const s = q.toLowerCase(); list = list.filter((x) => x.title.toLowerCase().includes(s) || x.description.toLowerCase().includes(s) || x.skills.some((k) => k.toLowerCase().includes(s))) }
    if (category) list = list.filter((s) => s.category === category)
    return list
  }, [data.services, campusId, q, category])
  const runSearch = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!q.trim()) return
    recordDemandEvent(q, 'service', results.length, currentUser ? { stateId: scopeCampus?.stateId, campusId: currentUser.campusId } : {}, { category })
  }
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
    <PageHeader eyebrow="Packages" title="Explore services" subtitle="Fixed-price packages from campus freelancers, with clear delivery times." />
    <form onSubmit={runSearch} className="mb-6 flex items-center gap-2 rounded-2xl surface px-4 py-3 shadow-soft"><Search size={19} className="text-violet" /><input value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent text-sm outline-none placeholder:text-muted" placeholder="Search services…" /><Badge tone="sage">{results.length} services</Badge><Button type="submit" size="sm">Search</Button></form>
    <div className="mb-6 flex flex-wrap gap-2"><button onClick={() => setCategory('')} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${!category ? 'bg-violet text-white' : 'surface border border-app text-muted hover:text-violet'}`}>All</button>{SERVICE_CATEGORIES.map((c) => <button key={c} onClick={() => setCategory(c)} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${category === c ? 'bg-violet text-white' : 'surface border border-app text-muted hover:text-violet'}`}>{c}</button>)}</div>
    {results.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{results.map((s) => <ServiceCard key={s.id} service={s} />)}</div> : <EmptyState icon={<Sparkles size={24} />} title="No services found" description="Try a different search or category." />}
  </div>
}
