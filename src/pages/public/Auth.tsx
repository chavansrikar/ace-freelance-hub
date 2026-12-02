import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles, Upload, X, CheckCircle2, Info, GraduationCap, BriefcaseBusiness, UserRound, MessageSquare } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Alert, Avatar, Button, Card, Checkbox, Input, Select, Textarea } from '../../components/ui'
import { DEMO_ACCOUNTS, DEPARTMENTS, SKILLS } from '../../lib/constants'
import { cn } from '../../lib/utils'
import type { Role } from '../../types'
import { StudentSkillPicker } from './V11'

function AuthShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  return <div className="gradient-hero min-h-[calc(100vh-4rem)]"><div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
    <div className="hidden flex-col justify-center lg:flex"><span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-violet/20 surface px-4 py-2 text-xs font-semibold text-violet"><Sparkles size={14} /> Your campus, your marketplace</span><h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight">Where campus talent meets real opportunity.</h2><p className="mt-5 max-w-md text-sm leading-relaxed text-muted">A private, verified space for students, faculty and alumni to work together — built for the way colleges actually operate.</p><div className="mt-9 space-y-4">{[
      { icon: <ShieldCheck size={18} />, t: 'Verification you can trust', d: 'Official domains, admin approval and clear status — no fake profiles.' },
      { icon: <GraduationCap size={18} />, t: 'One campus, one community', d: 'Every project, service and conversation is isolated to your campus.' },
      { icon: <BriefcaseBusiness size={18} />, t: 'Work that builds a reputation', d: 'Deliverables, reviews and history that stay with you.' },
    ].map((f) => <div key={f.t} className="flex gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lavender/20 text-violet">{f.icon}</span><div><div className="text-sm font-bold">{f.t}</div><div className="mt-0.5 text-xs text-muted">{f.d}</div></div></div>)}</div></div>
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-md"><Card className="p-6 sm:p-8"><h1 className="font-display text-2xl font-extrabold">{title}</h1><p className="mt-1.5 text-sm text-muted">{subtitle}</p><div className="mt-7">{children}</div></Card></motion.div>
  </div></div>
}

export function Login() {
  const { login, data } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const invited = (location.state as { invited?: boolean; email?: string } | null)?.invited
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [remember, setRemember] = useState(true)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const res = login(email, password)
    if (!res.ok) return setError(res.error || 'Unable to sign in.')
    const user = data.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())!
    navigate(user.role === 'super_admin' || user.role === 'campus_admin' ? '/admin' : '/app/dashboard')
  }
  const quickFill = (mail: string) => { setEmail(mail); setPassword('demo1234'); setError('') }

  return <AuthShell title="Welcome back" subtitle="Sign in to continue to your campus workspace.">
    {invited && <div className="mb-4"><Alert tone="success">Your administrator account is ready. Sign in with the email from your invitation and the password you just created.</Alert></div>}
    {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}
    <form onSubmit={submit} className="space-y-4">
      <Input label="Email address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@campus.edu" />
      <div className="relative"><Input label="Password" type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-9 text-muted hover:text-violet" aria-label="Toggle password">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
      <div className="flex items-center justify-between"><Checkbox checked={remember} onChange={setRemember} label="Remember me" /><button type="button" onClick={() => setError('Demo mode: password reset is simulated. Use the demo accounts below, or reset in a live Supabase deployment.')} className="text-xs font-semibold text-violet">Forgot password?</button></div>
      {error.startsWith('Demo mode') && <Alert tone="info">{error}</Alert>}
      <Button type="submit" className="w-full">Sign in <ArrowRight size={15} /></Button>
    </form>
    <div className="my-6 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-[var(--border)]" /> DEMO ACCOUNTS <span className="h-px flex-1 bg-[var(--border)]" /></div>
    <div className="space-y-1.5">{DEMO_ACCOUNTS.map((a) => <button key={a.email} onClick={() => quickFill(a.email)} className="flex w-full items-center justify-between rounded-xl border border-app px-3 py-2.5 text-left text-sm transition hover:border-violet/40 hover:bg-lavender/8"><span><span className="font-semibold">{a.label}</span><span className="ml-2 text-xs text-muted">{a.role}</span></span><span className="text-xs text-violet">Use →</span></button>)}</div>
    <p className="mt-3 text-center text-[11px] text-muted">All demo accounts use password <b>demo1234</b>. No real accounts or payments are involved.</p>
    <p className="mt-5 text-center text-sm text-muted">New here? <Link to="/register" className="font-semibold text-violet">Create an account</Link></p>
  </AuthShell>
}

const roleOptions: { id: Role; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: 'student', label: 'Student', icon: <GraduationCap size={18} />, desc: 'Find work, offer services' },
  { id: 'faculty', label: 'Faculty', icon: <BriefcaseBusiness size={18} />, desc: 'Post tasks, hire talent' },
  { id: 'alumni', label: 'Alumni', icon: <UserRound size={18} />, desc: 'Hire, mentor, collaborate' },
]

export function Register() {
  const { data, register } = useApp()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [role, setRole] = useState<Role>('student')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [campusId, setCampusId] = useState(data.campuses.find((c) => c.status === 'active')?.id || data.campuses[0].id)
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [academicYear, setAcademicYear] = useState('')
  const [graduationYear, setGraduationYear] = useState('')
  const [phone, setPhone] = useState('')
  const [courseId, setCourseId] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [avatar, setAvatar] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')

  const toggleSkill = (s: string) => setSkills((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s])
  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Please choose an image file.')
    if (file.size > 4 * 1024 * 1024) return setError('Image must be smaller than 4 MB.')
    const reader = new FileReader()
    reader.onload = () => { setAvatar(String(reader.result)); setError('') }
    reader.readAsDataURL(file)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) return setError('Passwords do not match.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    if (!agree) return setError('Please accept the community guidelines.')
    const res = register({ fullName, email, password, role, campusId, department, academicYear, graduationYear, phone, avatar, skills, courseId: courseId || undefined, departmentId: departmentId || undefined })
    if (!res.ok) return setError(res.error || 'Registration failed.')
    navigate('/app/dashboard', { state: { welcome: true, requiresVerification: res.requiresVerification } })
  }

  const campus = data.campuses.find((c) => c.id === campusId)
  const domainMatch = campus && email.toLowerCase().endsWith(campus.emailDomain.toLowerCase())

  return <AuthShell title="Create your account" subtitle="Join your campus community in under two minutes.">
    {error && <div className="mb-4"><Alert tone="error">{error}</Alert></div>}
    <form onSubmit={submit} className="space-y-5">
      <div><label className="label">I am joining as</label><div className="grid grid-cols-3 gap-2">{roleOptions.map((r) => <button type="button" key={r.id} onClick={() => setRole(r.id)} className={cn('rounded-xl border p-3 text-left transition', role === r.id ? 'border-violet bg-lavender/12' : 'border-app hover:border-violet/40')}><span className={cn('mb-2 flex h-8 w-8 items-center justify-center rounded-lg', role === r.id ? 'bg-violet text-white' : 'bg-[var(--muted)]/10 text-muted')}>{r.icon}</span><span className="block text-xs font-bold">{r.label}</span><span className="mt-0.5 hidden text-[10px] text-muted sm:block">{r.desc}</span></button>)}</div></div>
      <div className="flex items-center gap-4"><div className="relative"><Avatar name={fullName || 'You'} src={avatar} size={64} /><button type="button" onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-violet text-white shadow"><Upload size={12} /></button><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} /></div><div className="min-w-0 flex-1"><div className="text-sm font-bold">Profile photo</div><p className="mt-1 text-xs text-muted">Optional now — add a clear photo so classmates can recognise you. JPG/PNG up to 4 MB.</p>{avatar && <button type="button" onClick={() => setAvatar('')} className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-rose-600"><X size={12} /> Remove photo</button>}</div></div>
      <div className="grid gap-4 sm:grid-cols-2"><Input label="Full name" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" /><Input label="Email address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@campus.edu" /></div>
      <div className="grid gap-4 sm:grid-cols-2"><Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /><Input label="Confirm password" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password" /></div>
      <div className="grid gap-4 sm:grid-cols-2"><Select label="Campus" value={campusId} onChange={(e) => setCampusId(e.target.value)}>{data.campuses.filter((c) => c.status === 'active').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select><Select label="Department" value={department} onChange={(e) => setDepartment(e.target.value)}>{DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}</Select></div>
      <div className="grid gap-4 sm:grid-cols-2"><Input label={role === 'alumni' ? 'Graduation year' : 'Course / academic year'} value={role === 'alumni' ? graduationYear : academicYear} onChange={(e) => role === 'alumni' ? setGraduationYear(e.target.value) : setAcademicYear(e.target.value)} placeholder={role === 'alumni' ? 'e.g. 2021' : 'e.g. 3rd Year'} /><Input label="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 …" /></div>
      <div className="grid gap-4 sm:grid-cols-2"><Select label="Course (for recommended skills)" value={courseId} onChange={(e) => { setCourseId(e.target.value); setDepartmentId('') }}><option value="">Select course</option>{data.courses.filter((c) => c.campusId === campusId && c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select><Select label="Department / specialisation" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}><option value="">Select department</option>{data.departments.filter((d) => d.campusId === campusId && d.active && (!courseId || d.courseId === courseId)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select></div>
      <StudentSkillPicker campusId={campusId} courseId={courseId} departmentId={departmentId} selected={skills} onToggle={toggleSkill} fallback={SKILLS} />
      <div><div className="mb-2 flex items-center gap-2 text-xs"><Info size={14} className={domainMatch ? 'text-emerald-500' : 'text-amber-500'} />{domainMatch ? <span className="text-emerald-600">Official campus domain detected — your account will be auto-verified.</span> : <span className="text-muted">Using a personal email? Your account will stay <b>pending</b> until a campus admin verifies you.</span>}</div><Checkbox checked={agree} onChange={setAgree} label="I agree to the community guidelines and campus verification rules." /></div>
      <Button type="submit" className="w-full">Create account <ArrowRight size={15} /></Button>
    </form>
    <p className="mt-5 text-center text-sm text-muted">Already a member? <Link to="/login" className="font-semibold text-violet">Sign in</Link></p>
  </AuthShell>
}

export function About() {
  return <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
    <div className="text-center"><span className="text-xs font-bold uppercase tracking-[0.2em] text-violet">About the platform</span><h1 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-extrabold tracking-tight">Built for the way campuses actually work.</h1><p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted">Campus Freelance Hub is a multi-campus marketplace where academic knowledge and real-world work meet. It gives every college a private, branded space to connect students, faculty and alumni around meaningful projects.</p></div>
    <div className="mt-12 grid gap-5 md:grid-cols-3">{[
      { icon: <ShieldCheck size={22} />, t: 'Trust by design', d: 'Verification statuses, admin approval and tenant isolation are part of the data model — not an afterthought.' },
      { icon: <Sparkles size={22} />, t: 'Made for faculty', d: 'Quick Tasks turn repetitive academic preparation into a two-minute post that reaches capable students.' },
      { icon: <CheckCircle2 size={22} />, t: 'Real outcomes', d: 'Proposals, conversations, deliverables, revisions and reviews track work from brief to completion.' },
    ].map((v) => <Card key={v.t} className="p-6"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-lavender/20 text-violet">{v.icon}</div><h3 className="font-display font-bold">{v.t}</h3><p className="mt-2 text-sm text-muted">{v.d}</p></Card>)}</div>
    <Card className="mt-8 p-8"><h2 className="font-display text-2xl font-bold">Our principles</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{['Campus data never leaks between institutions.', 'Verification is visible, never assumed.', 'No fake payments or simulated transactions.', 'Admins get real controls, not decorative buttons.'].map((p) => <div key={p} className="flex items-start gap-2 text-sm"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-500" />{p}</div>)}</div></Card>
  </div>
}

export function HowItWorks() {
  const steps = [
    { n: '01', t: 'Join with your campus', d: 'Register with a student, faculty or alumni role. Use your official email for instant verification, or request admin approval.', icon: <UserRound size={20} /> },
    { n: '02', t: 'Post a brief or offer a service', d: 'Publish a project, use a Quick Task template, or list a fixed-price service with delivery time and revisions.', icon: <BriefcaseBusiness size={20} /> },
    { n: '03', t: 'Review proposals', d: 'Compare cover messages, prices and delivery estimates. Shortlist, accept or invite specific campus members.', icon: <Sparkles size={20} /> },
    { n: '04', t: 'Work together', d: 'Use project-specific messaging, share reference files and track deadlines in one place.', icon: <MessageSquare size={20} /> },
    { n: '05', t: 'Deliver and review', d: 'Submit deliverables, request revisions, approve completion and leave a review that builds campus reputation.', icon: <CheckCircle2 size={20} /> },
  ]
  return <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6"><div className="text-center"><span className="text-xs font-bold uppercase tracking-[0.2em] text-violet">A clear workflow</span><h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight">How it works</h1><p className="mt-3 text-sm text-muted">Five steps from idea to a completed, reviewed collaboration.</p></div>
    <div className="mt-12 space-y-4">{steps.map((s) => <Card key={s.n} className="flex items-start gap-5 p-6"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-lavender/20 text-violet">{s.icon}</span><div><span className="text-[11px] font-bold tracking-widest text-violet">STEP {s.n}</span><h3 className="font-display text-lg font-bold">{s.t}</h3><p className="mt-1 text-sm text-muted">{s.d}</p></div></Card>)}</div>
    <div className="mt-10 text-center"><Link to="/register" className="btn-primary">Get started <ArrowRight size={15} /></Link></div>
  </div>
}
