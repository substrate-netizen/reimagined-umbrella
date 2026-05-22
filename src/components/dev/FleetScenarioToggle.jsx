import { FlaskConical } from 'lucide-react'
import { useUiStore } from '../../lib/store.js'
import { cn } from '../../lib/cn.js'

const SCENARIOS = [
  { id: 'empty', label: 'Empty' },
  { id: 'single', label: '1 GPU' },
  { id: 'normal', label: 'Normal' },
  { id: 'heavy', label: 'Heavy' },
]

/**
 * Dev-only floating control to swap the Overview page's data scenario.
 * Renders nothing in production builds.
 */
export function FleetScenarioToggle() {
  const scenario = useUiStore((s) => s.fleetScenario)
  const setScenario = useUiStore((s) => s.setFleetScenario)
  const setHasClusters = useUiStore((s) => s.setHasClusters)
  const closeConnect = useUiStore((s) => s.closeConnectModal)

  if (!import.meta.env.DEV) return null

  const pick = (id) => {
    setScenario(id)
    // Auto-flip the cluster flag so the empty state isn't shadowed by the
    // Connect-Cluster modal while iterating, and so 'heavy' lands you straight
    // on the populated dashboard.
    if (id === 'empty') {
      setHasClusters(false)
    } else {
      setHasClusters(true)
      closeConnect()
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full border border-base-300 bg-base-100/95 px-2.5 py-1.5 shadow-lg backdrop-blur">
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/55">
        <FlaskConical size={12} />
        Dev · Overview
      </span>
      <div className="flex items-center gap-0.5">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => pick(s.id)}
            className={cn(
              'rounded-full px-2.5 py-0.5 font-mono text-[11px] transition',
              scenario === s.id
                ? 'bg-primary text-primary-content'
                : 'text-base-content/65 hover:text-base-content',
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}
