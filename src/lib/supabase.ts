import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** True only when both public Supabase credentials are configured. */
export const backendConfigured = Boolean(url && anonKey)

/**
 * Public, anon-key client. Safe to use in the browser: all access is governed
 * by the RLS policies in supabase/migrations/002_rls.sql.
 * The V1 UI ships in demo mode; this client is the integration point for live
 * auth/storage/data operations once credentials are supplied.
 */
export const supabase: SupabaseClient | null = backendConfigured
  ? createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null

export type { SupabaseClient }
