import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const AUTH_BYPASS = import.meta.env.VITE_AUTH_BYPASS === '1'

export const supabase =
  url && anonKey
    ? createClient(url, anonKey)
    : null

export function isSupabaseReady() {
  return Boolean(supabase)
}
