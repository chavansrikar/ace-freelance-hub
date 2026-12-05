import type { DemandCluster, DemandSearchType, SearchDemandEvent } from '../types'

/** Deterministic, taxonomy-first demand classification. No external AI calls. */
const SYNONYMS: Record<string, string> = {
  ml: 'machine learning', 'ml engineer': 'machine learning engineer',
  'ai developer': 'ai engineer', 'react js': 'react developer',
  'reactjs': 'react developer', 'react': 'react developer',
  'ui ux designer': 'ui/ux designer', 'ui designer': 'ui/ux designer',
  'ux designer': 'ui/ux designer', 'node': 'node.js developer',
  'nodejs': 'node.js developer', 'node.js': 'node.js developer',
  'frontend': 'frontend developer', 'front end': 'frontend developer',
  'backend': 'backend developer', 'back end': 'backend developer',
  'fullstack': 'full stack developer', 'full-stack': 'full stack developer',
  'power bi': 'power bi developer', 'pbi': 'power bi developer',
  'ppt': 'ppt designer', 'powerpoint': 'ppt designer',
  'gen ai': 'generative ai developer', 'genai': 'generative ai developer',
  'auto cad': 'autocad designer',
}

const ROLE_PATTERNS: { role: string; tokens: string[] }[] = [
  { role: 'Machine Learning Engineer', tokens: ['machine learning', 'ml engineer', 'ml developer'] },
  { role: 'AI Engineer', tokens: ['ai engineer', 'ai developer', 'artificial intelligence'] },
  { role: 'Generative AI Developer', tokens: ['generative ai', 'genai', 'langchain', 'llm'] },
  { role: 'Prompt Engineer', tokens: ['prompt engineer', 'prompting'] },
  { role: 'Deep Learning Engineer', tokens: ['deep learning', 'tensorflow', 'pytorch'] },
  { role: 'NLP Engineer', tokens: ['nlp', 'natural language'] },
  { role: 'Computer Vision Engineer', tokens: ['computer vision', 'opencv'] },
  { role: 'React Developer', tokens: ['react'] },
  { role: 'Node.js Developer', tokens: ['node.js', 'nodejs', 'node'] },
  { role: 'Python Developer', tokens: ['python developer', 'python dev'] },
  { role: 'Java Developer', tokens: ['java developer', 'java dev'] },
  { role: 'Full Stack Developer', tokens: ['full stack', 'fullstack', 'full-stack'] },
  { role: 'Frontend Developer', tokens: ['frontend', 'front end'] },
  { role: 'Backend Developer', tokens: ['backend', 'back end'] },
  { role: 'Data Scientist', tokens: ['data scientist'] },
  { role: 'Data Analyst', tokens: ['data analyst', 'data analytics'] },
  { role: 'Data Engineer', tokens: ['data engineer'] },
  { role: 'Power BI Developer', tokens: ['power bi', 'pbi'] },
  { role: 'Tableau Developer', tokens: ['tableau'] },
  { role: 'Android Developer', tokens: ['android'] },
  { role: 'iOS Developer', tokens: ['ios developer', 'iphone'] },
  { role: 'Flutter Developer', tokens: ['flutter'] },
  { role: 'React Native Developer', tokens: ['react native'] },
  { role: 'UI/UX Designer', tokens: ['ui/ux', 'ui ux', 'ux designer', 'ui designer'] },
  { role: 'Graphic Designer', tokens: ['graphic designer', 'graphic design'] },
  { role: 'Logo Designer', tokens: ['logo design', 'logo designer'] },
  { role: 'Video Editor', tokens: ['video editor', 'video editing'] },
  { role: 'Content Writer', tokens: ['content writer', 'content writing'] },
  { role: 'SEO Specialist', tokens: ['seo'] },
  { role: 'Embedded Systems Developer', tokens: ['embedded'] },
  { role: 'IoT Developer', tokens: ['iot', 'internet of things'] },
  { role: 'VLSI Engineer', tokens: ['vlsi', 'verilog'] },
  { role: 'CAD Designer', tokens: ['autocad', 'autocad designer', 'cad designer', 'revit'] },
  { role: 'PPT Designer', tokens: ['ppt', 'powerpoint', 'presentation design'] },
  { role: 'Technical Writer', tokens: ['technical writer', 'documentation specialist'] },
  { role: 'Research Assistant', tokens: ['research assistant'] },
  { role: 'Excel Specialist', tokens: ['excel', 'excel specialist'] },
]

export function sanitizeQuery(raw: string) {
  return raw
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '')
    .replace(/(?:\+?\d[\d\s-]{7,}\d)/g, '')
    .replace(/\b(?:sk_[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{10,}|eyJ[A-Za-z0-9._-]{10,})\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}

export function normalizeQuery(raw: string) {
  let n = sanitizeQuery(raw).toLowerCase().replace(/[^a-z0-9+#.\s/-]/g, ' ')
  n = n.replace(/\s+/g, ' ').trim()
  return SYNONYMS[n] || Object.entries(SYNONYMS).reduce((acc, [k, v]) => acc.replace(new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'), v), n)
}

export function classifyQuery(raw: string, clusters: DemandCluster[], skills: { id: string; name: string }[]) {
  const normalized = normalizeQuery(raw)
  const match = ROLE_PATTERNS.find((p) => p.tokens.some((t) => normalized.includes(t)))
  const classifiedRole = match?.role || (normalized && !clusters.some((c) => c.keywords.some((k) => normalized.includes(k))) ? '' : normalized)
  // Prefer the classified role over generic keywords (e.g. "LangChain Developer" is AI, not generic web).
  const cluster = clusters.find((c) => c.active && c.roles.some((r) => r.toLowerCase() === classifiedRole.toLowerCase()))
    || clusters.find((c) => c.active && c.keywords.some((k) => k.length > 2 && new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(normalized)))
  // Exact or word-boundary skill match only — never match a one-letter skill inside another word.
  const skill = skills.find((s) => s.name.length > 1 && (s.name.toLowerCase() === normalized || new RegExp(`\\b${s.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(normalized)))
  const confidence = classifiedRole ? (cluster ? 0.9 : 0.65) : 0
  return {
    normalizedQuery: normalized || sanitizeQuery(raw),
    classifiedRole,
    clusterId: cluster?.id || '',
    matchedSkillId: skill?.id,
    classificationStatus: (classifiedRole && cluster ? 'classified' : 'unclassified') as SearchDemandEvent['classificationStatus'],
    classificationConfidence: confidence,
  }
}

export function requesterRef() {
  try {
    let ref = sessionStorage.getItem('cfh_requester_ref')
    if (!ref) { ref = `anon_${Math.random().toString(36).slice(2, 12)}`; sessionStorage.setItem('cfh_requester_ref', ref) }
    return ref
  } catch { return 'anon_session' }
}

/** Session + time-window dedupe: same query/scope within 60 s is one signal. */
export function isDuplicate(raw: string, type: DemandSearchType, scope: string, windowMs = 60000) {
  try {
    const key = `${type}:${normalizeQuery(raw)}:${scope}`
    const store = JSON.parse(sessionStorage.getItem('cfh_demand_dedupe') || '{}') as Record<string, number>
    const last = store[key]
    if (last && Date.now() - last < windowMs) return true
    store[key] = Date.now()
    sessionStorage.setItem('cfh_demand_dedupe', JSON.stringify(store))
    return false
  } catch { return false }
}

export function inRange(date: string, days: number) {
  if (!days) return true
  return Date.now() - new Date(date).getTime() <= days * 86400000
}

export function trend(events: SearchDemandEvent[], days: number) {
  const current = events.filter((e) => inRange(e.createdAt, days)).length
  const previous = events.filter((e) => {
    const age = Date.now() - new Date(e.createdAt).getTime()
    return age > days * 86400000 && age <= days * 2 * 86400000
  }).length
  return { current, previous, change: current - previous, pct: previous > 0 ? Math.round(((current - previous) / previous) * 100) : null }
}
