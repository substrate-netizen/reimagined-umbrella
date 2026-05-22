import { useEffect, useState } from 'react'
import { AUTH_BYPASS, supabase } from './supabase'

const DEMO_USER = {
  id: 'demo-user',
  email: 'demo@serenity.cloud',
  user_metadata: { full_name: 'Demo User', avatar_url: null },
}

export function useSession() {
  const [session, setSession] = useState(() =>
    AUTH_BYPASS ? { user: DEMO_USER } : null,
  )
  // No real Supabase client + no bypass → finish loading immediately.
  // With a client and no bypass → wait for getSession() to resolve.
  const [loading, setLoading] = useState(
    () => !AUTH_BYPASS && Boolean(supabase),
  )

  useEffect(() => {
    if (AUTH_BYPASS || !supabase) return undefined
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })
    return () => {
      mounted = false
      sub?.subscription?.unsubscribe?.()
    }
  }, [])

  return { session, loading, isAuthenticated: Boolean(session) }
}

export function signOut() {
  if (supabase) supabase.auth.signOut()
}
