#!/usr/bin/env node
/**
 * Dev/staging-only demo admin seeder.
 *
 * Creates four demo administrators through Supabase Auth (hashed passwords only),
 * links them to application profile/role records, and prints generated temporary
 * passwords exactly once. Idempotent by email.
 *
 * NEVER run against production. Requires explicit opt-in.
 */
import { createClient } from '@supabase/supabase-js'
import { randomBytes, randomUUID } from 'node:crypto'

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const allow = process.env.ALLOW_DEMO_SEED === 'true'
const envName = process.env.DEMO_ENV || process.env.VERCEL_ENV || 'development'

if (['production', 'prod'].includes(envName.toLowerCase()) || !allow) {
  console.error('Refusing to seed: set DEMO_ENV=staging (or development) and ALLOW_DEMO_SEED=true. Production is never allowed.')
  process.exit(1)
}
if (!url || !serviceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY (server-side only).')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })

const DOMAIN = '@campusfreelancehub.demo'
const ACCOUNTS = [
  { level: 'Platform Owner', email: `owner${DOMAIN}`, fullName: 'Platform Owner', role: 'super_admin', scope: 'Entire platform', campus: null, state: null, course: null, department: null },
  { level: 'State Admin', email: `telangana.admin${DOMAIN}`, fullName: 'Telangana State Admin', role: 'state_admin', scope: 'Telangana', campus: null, state: 'Telangana', course: null, department: null },
  { level: 'Campus Admin', email: `ace.admin${DOMAIN}`, fullName: 'ACE Campus Admin', role: 'campus_admin', scope: 'ACE Engineering College', campus: 'ace-engineering-college', state: 'Telangana', course: null, department: null },
  { level: 'Department Admin', email: `cseaiml.admin${DOMAIN}`, fullName: 'ACE CSE-AIML Department Admin', role: 'department_admin', scope: 'B.Tech CSE-AIML', campus: 'ace-engineering-college', state: 'Telangana', course: 'B.Tech', department: 'CSE – Artificial Intelligence and Machine Learning' },
]

async function findId(table, column, value) {
  const { data, error } = await supabase.from(table).select('id').eq(column, value).maybeSingle()
  if (error) throw error
  return data?.id || null
}

function tempPassword() {
  // 24 characters, mixed character classes, generated per account per run.
  return `D3mo-${randomBytes(16).toString('base64url').slice(0, 19)}Aa1!`
}

const results = []
for (const account of ACCOUNTS) {
  const existing = await findId('users', 'email', account.email)
  if (existing) { results.push({ ...account, status: 'exists (unchanged)', password: '—' }); continue }

  const stateId = account.state ? await findId('states', 'name', account.state) : null
  const campusId = account.campus ? await findId('campuses', 'slug', account.campus) : null
  const campusForOwner = await findId('campuses', 'slug', 'northbridge')
  const resolvedCampusId = campusId || campusForOwner
  if (!resolvedCampusId) throw new Error('Run 001–005 migrations and 003 seed before seeding demo admins.')

  const courseId = account.course && campusId
    ? (await supabase.from('courses').select('id').eq('campus_id', campusId).eq('name', account.course).maybeSingle()).data?.id || null
    : null
  const departmentId = account.department && campusId
    ? (await supabase.from('departments').select('id').eq('campus_id', campusId).eq('name', account.department).maybeSingle()).data?.id || null
    : null

  const password = tempPassword()
  const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
    email: account.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: account.fullName, demo_account: true, require_password_change: true },
  })
  if (authError) throw authError

  const { error: profileError } = await supabase.from('users').insert({
    id: randomUUID(),
    auth_user_id: authUser.user.id,
    campus_id: resolvedCampusId,
    state_id: stateId,
    course_id: courseId,
    department_id: departmentId,
    full_name: account.fullName,
    email: account.email,
    role: account.role,
    department: account.department || 'Administration',
    designation: account.level,
    verification_status: 'verified',
    profile_completion: 70,
    privacy: 'private',
  })
  if (profileError) throw profileError
  results.push({ ...account, status: 'created', password })
}

console.log('\nDemo admin seeding complete (dev/staging only)\n')
console.table(results.map(({ level, email, scope, status, password }) => ({ level, email, scope, status, password })))
console.log('\nTemporary passwords are shown ONCE. Store them securely, sign in, and change them immediately.')
console.log('To remove these accounts later: npm run reset:demo-admins\n')
