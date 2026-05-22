import { useEffect } from 'react'
import { Sidebar } from './Sidebar.jsx'
import { Topbar } from './Topbar.jsx'
import { CommandPalette } from './CommandPalette.jsx'
import { WelcomeTour } from '../onboarding/WelcomeTour.jsx'
import { useUiStore } from '../../lib/store.js'

export function AppShell({ children }) {
  const setCmdkOpen = useUiStore((s) => s.setCmdkOpen)
  const cmdkOpen = useUiStore((s) => s.cmdkOpen)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdkOpen(!useUiStore.getState().cmdkOpen)
      }
      if (e.key === 'Escape' && useUiStore.getState().cmdkOpen) {
        setCmdkOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setCmdkOpen])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-base-100">
      <Sidebar />
      <div className="flex h-full min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="min-h-0 flex-1 overflow-y-auto bg-base-100">
          {children}
        </main>
      </div>
      {cmdkOpen && <CommandPalette />}
      <WelcomeTour />
    </div>
  )
}
