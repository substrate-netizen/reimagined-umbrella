import { Navigate, Outlet } from 'react-router-dom'
import { AppShell } from '../layout/AppShell.jsx'
import { useSession } from '../../lib/useSession.js'

export function Protected() {
  const { isAuthenticated, loading } = useSession()
  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center text-base-content/60">
        <span className="font-mono text-xs uppercase tracking-widest">
          loading serenity…
        </span>
      </div>
    )
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
