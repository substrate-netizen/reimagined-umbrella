import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronDown, Command, LogOut } from 'lucide-react'
import { LivePill } from '../common/LiveDot.jsx'
import { ThemeToggle } from './ThemeToggle.jsx'
import { useUiStore } from '../../lib/store.js'
import { signOut } from '../../lib/useSession.js'
import { cn } from '../../lib/cn.js'

const PROJECT_OPTIONS = ['All', 'acme-ml', 'dev-sandbox', 'vllm-prod']
const RANGE_OPTIONS = [
  'Last 5m',
  'Last 15m',
  'Last 1h',
  'Last 6h',
  'Last 24h',
  'Last 7d',
  'Last 30d',
]

export function Topbar() {
  const setCmdkOpen = useUiStore((s) => s.setCmdkOpen)
  const [project, setProject] = useState('All')
  const [range, setRange] = useState('Last 6h')
  const location = useLocation()

  // Hide the workload filter row on detail pages (they have their own breadcrumb)
  const showFilters = !location.pathname.startsWith('/workloads/')

  return (
    <header className="flex items-center gap-3 border-b border-base-300 bg-base-100/80 px-5 py-3.5 backdrop-blur">
      {showFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative inline-flex items-center">
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className={cn(
                'appearance-none rounded-full border border-base-300 bg-base-100 py-1 pl-3 pr-7 font-mono text-xs text-base-content/80 transition',
                'hover:border-base-content/40 hover:text-base-content focus:border-base-content focus:outline-none',
              )}
            >
              {PROJECT_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  Project: {p}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="pointer-events-none absolute right-2 text-base-content/50"
            />
          </div>
          <div className="relative inline-flex items-center">
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className={cn(
                'appearance-none rounded-full border border-base-300 bg-base-100 py-1 pl-3 pr-7 font-mono text-xs text-base-content/80 transition',
                'hover:border-base-content/40 hover:text-base-content focus:border-base-content focus:outline-none',
              )}
            >
              {RANGE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="pointer-events-none absolute right-2 text-base-content/50"
            />
          </div>
        </div>
      )}

      <div className="ml-auto flex items-center gap-2">
        <LivePill />
        <button
          type="button"
          onClick={() => setCmdkOpen(true)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border border-base-300 bg-base-100 px-2 py-1 font-code text-[11px] text-base-content/70',
            'hover:border-primary/40 hover:text-primary transition',
          )}
        >
          <Command size={12} />
          K
        </button>
        <ThemeToggle />
        <button
          type="button"
          onClick={signOut}
          aria-label="Sign out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-base-300 bg-base-100 text-base-content/70 hover:border-base-content/40 hover:text-base-content transition"
        >
          <LogOut size={14} />
        </button>
      </div>
    </header>
  )
}
