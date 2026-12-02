import { useEffect, useState } from 'react'
import { GraduationCap, Loader2, Plus, Sparkles, Info } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Input, Select } from '../ui'
import { cn } from '../../lib/utils'

export interface AcademicSelection {
  stateId: string
  campusId: string
  courseId: string
  departmentId: string
  skills: string[]
}

export const EMPTY_ACADEMIC: AcademicSelection = { stateId: '', campusId: '', courseId: '', departmentId: '', skills: [] }

interface Props {
  value: AcademicSelection
  onChange: (next: AcademicSelection) => void
  allowCustomSkills?: boolean
  compact?: boolean
}

/**
 * Cascading academic identity selector: State → College → Course → Department → Skills.
 * Options come exclusively from administrative records (active/approved only).
 * Used by registration and editable profiles so classification stays consistent.
 */
export default function AcademicSelector({ value, onChange, allowCustomSkills = true, compact = false }: Props) {
  const { data } = useApp()
  const [loading, setLoading] = useState(false)
  const [skillQuery, setSkillQuery] = useState('')
  const [customSkill, setCustomSkill] = useState('')

  useEffect(() => {
    if (!value.stateId) return
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 220)
    return () => window.clearTimeout(timer)
  }, [value.stateId])

  const campuses = data.campuses.filter((c) => c.status === 'active' && c.stateId === value.stateId)
  const courses = data.courses.filter((c) => c.campusId === value.campusId && c.active)
  const departments = data.departments.filter((d) => d.courseId === value.courseId && d.active)
  const suggested = data.skills.filter((s) =>
    s.active && s.recommended && s.departmentId === value.departmentId &&
    (!s.campusId || s.campusId === value.campusId) &&
    s.name.toLowerCase().includes(skillQuery.toLowerCase()),
  )

  const toggleSkill = (skill: string) => onChange({
    ...value,
    skills: value.skills.includes(skill) ? value.skills.filter((s) => s !== skill) : [...value.skills, skill],
  })
  const addCustom = () => {
    const name = customSkill.trim()
    if (!name || value.skills.includes(name)) return
    onChange({ ...value, skills: [...value.skills, name] })
    setCustomSkill('')
  }

  return <div className={cn(compact ? 'space-y-3' : 'space-y-5')}>
    <div>
      <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lavender/18 text-violet"><GraduationCap size={16} /></span><div><div className="text-sm font-bold">Academic identity</div><div className="text-[11px] text-muted">Classified through State → College → Course → Department.</div></div></div>
      <div className={cn('grid sm:grid-cols-2', compact ? 'gap-2' : 'gap-3')}>
        <Select label="State" value={value.stateId} onChange={(e) => onChange({ stateId: e.target.value, campusId: '', courseId: '', departmentId: '', skills: [] })}>
          <option value="">Select state</option>
          {data.states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
        <Select label="College / campus" value={value.campusId} disabled={!value.stateId || loading} onChange={(e) => onChange({ ...value, campusId: e.target.value, courseId: '', departmentId: '', skills: [] })}>
          <option value="">{loading ? 'Loading colleges…' : value.stateId ? 'Select college' : 'Select a state first'}</option>
          {!loading && campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select label="Course" value={value.courseId} disabled={!value.campusId} onChange={(e) => onChange({ ...value, courseId: e.target.value, departmentId: '', skills: [] })}>
          <option value="">{value.campusId ? 'Select course' : 'Select a college first'}</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ''}</option>)}
        </Select>
        <Select label="Department / branch" value={value.departmentId} disabled={!value.courseId} onChange={(e) => onChange({ ...value, departmentId: e.target.value, skills: [] })}>
          <option value="">{value.courseId ? 'Select department' : 'Select a course first'}</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
      </div>
      {value.stateId && !loading && !campuses.length && <p className="mt-2 text-xs text-amber-600">No approved campuses are available in this state yet. You can still register and complete your profile later.</p>}
      {value.campusId && !courses.length && <p className="mt-2 text-xs text-muted">This college has not published any active courses yet.</p>}
      {value.courseId && !departments.length && <p className="mt-2 text-xs text-muted">No active departments are configured for this course.</p>}
    </div>

    <div>
      <div className="mb-3 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage/60 text-[#3f6b52]"><Sparkles size={16} /></span><div><div className="text-sm font-bold">Professional skills</div><div className="text-[11px] text-muted">Recommended by your department's Skills Admin. Skills are separate from your academic identity.</div></div></div>
      <Input value={skillQuery} onChange={(e) => setSkillQuery(e.target.value)} placeholder={value.departmentId ? 'Search suggested skills…' : 'Select a department to see suggestions'} disabled={!value.departmentId} />
      {loading && value.stateId ? <div className="mt-3 flex items-center gap-2 text-xs text-muted"><Loader2 size={14} className="animate-spin" /> Loading options…</div> : value.departmentId ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {suggested.length ? suggested.map((s) => <button type="button" key={s.id} onClick={() => toggleSkill(s.name)} className={cn('rounded-lg border px-2.5 py-1 text-[11px] font-medium transition', value.skills.includes(s.name) ? 'border-violet bg-violet text-white' : 'border-app text-muted hover:border-violet/40')}>{value.skills.includes(s.name) && '✓ '}{s.name}</button>) : <span className="text-xs text-muted">No recommended skills have been added for this department yet.</span>}
        </div>
      ) : <p className="mt-2 text-xs text-muted">Choose a department above to load its recommended skills.</p>}
      {allowCustomSkills && <div className="mt-3 flex gap-2"><input className="input !py-1.5 !text-xs" value={customSkill} onChange={(e) => setCustomSkill(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom() } }} placeholder="Add another skill (optional)" /><button type="button" onClick={addCustom} className="btn-ghost !px-3 !py-1.5 !text-xs"><Plus size={13} /> Add</button></div>}
      {value.skills.length > 0 && <div className="mt-3 flex flex-wrap gap-1">{value.skills.map((s) => <button key={s} onClick={() => toggleSkill(s)} className="inline-flex items-center gap-1 rounded-full bg-lavender/15 px-2.5 py-1 text-[11px] font-medium text-violet" title="Click to remove">{s} <span className="text-[10px]">×</span></button>)}</div>}
      <p className="mt-2 flex items-start gap-1.5 text-[11px] text-muted"><Info size={12} className="mt-0.5 shrink-0" /> Completing this form does not verify college membership. Your campus administrator reviews academic claims separately.</p>
    </div>
  </div>
}
