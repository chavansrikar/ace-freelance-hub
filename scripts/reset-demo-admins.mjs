#!/usr/bin/env node
/**
 * Removes only the four @campusfreelancehub.demo admin accounts.
 * Requires explicit confirmation and dev/staging environment.
 */
import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const allow = process.env.ALLOW_DEMO_SEED === 'true'
const confirmed = process.argv.includes('--confirm')
const envName = process.env.DEMO_ENV || process.env.VERCEL_ENV || 'development'

if (['production', 'prod'].includes(envName.toLowerCase()) || !allow) {
  console.error('Refusing to reset: set DEMO_ENV=staging and ALLOW_DEMO_SEED=true. Production is never allowed.')
  process.exit(1)
}
if (!confirmed) { console.error('Pass --confirm to delete demo admin accounts.'); process.exit(1) }
if (!url || !serviceKey) { console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.'); process.exit(1) }

const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })
const emails = [
  'owner@campusfreelancehub.demo',
  'telangana.admin@campusfreelancehub.demo',
  'ace.admin@campusfreelancehub.demo',
  'cseaiml.admin@campusfreelancehub.demo',
]

for (const email of emails) {
  const { error: profileError } = await supabase.from('users').delete().eq('email', email)
  if (profileError) throw profileError
  const { data: list, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (listError) throw listError
  const authUser = list.users.find((u) => u.email?.toLowerCase() === email)
  if (authUser) {
    const { error } = await supabase.auth.admin.deleteUser(authUser.id)
    if (error) throw error
  }
  console.log(`Removed ${email}`)
}
console.log('Demo admin reset complete. Other demo data was not touched.')
