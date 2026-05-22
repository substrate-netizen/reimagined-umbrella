import { Command } from 'cmdk'
import { useNavigate } from 'react-router-dom'
import { useUiStore } from '../../lib/store.js'
import { workloads } from '../../mocks/workloads.js'

const NAV = [
  { label: 'Overview', to: '/overview' },
  { label: 'Workloads', to: '/workloads' },
  { label: 'Metrics', to: '/metrics' },
  { label: 'Logs', to: '/logs' },
  { label: 'Alerts', to: '/alerts' },
  { label: 'Settings', to: '/settings' },
  { label: 'Projects', to: '/projects' },
  { label: 'Team', to: '/team' },
  { label: 'Audit log', to: '/audit' },
]

export function CommandPalette() {
  const navigate = useNavigate()
  const close = () => useUiStore.getState().setCmdkOpen(false)

  const go = (to) => {
    close()
    navigate(to)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-base-content/30 px-4 pt-24 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-primary/25 bg-base-100 shadow-[0_30px_80px_-30px_rgba(34,197,94,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />
        <Command label="Command palette" loop>
          <div className="border-b border-base-300 px-3 py-2 flex items-center gap-2">
            <img src="/favicon.png" width={16} height={16} alt="" className="rounded-sm" />
            <Command.Input
              autoFocus
              placeholder="Jump to a page or find a workload…"
              className="w-full bg-transparent px-1 py-1.5 font-mono text-sm focus:outline-none"
            />
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.18em] [&_[cmdk-group-heading]]:text-base-content/40">
            <Command.Empty className="px-2 py-3 font-mono text-xs text-base-content/55">
              Nothing here. Try a workload name or a question.
            </Command.Empty>

            <Command.Group heading="Navigate">
              {NAV.map((n) => (
                <Command.Item
                  key={n.to}
                  value={`go ${n.label}`}
                  onSelect={() => go(n.to)}
                  className="flex cursor-pointer items-center justify-between rounded-md px-2 py-2 font-mono text-sm aria-selected:bg-primary/10 aria-selected:text-primary"
                >
                  <span>{n.label}</span>
                  <span className="font-mono text-[10px] text-base-content/40">
                    {n.to}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Workloads">
              {workloads.slice(0, 8).map((w) => (
                <Command.Item
                  key={w.id}
                  value={`workload ${w.name} ${w.kind} ${w.cluster}`}
                  onSelect={() => go(`/workloads/${w.id}`)}
                  className="flex cursor-pointer items-center justify-between rounded-md px-2 py-2 font-mono text-sm aria-selected:bg-primary/10 aria-selected:text-primary"
                >
                  <span>{w.name}</span>
                  <span className="font-mono text-[10px] text-base-content/40">
                    {w.devices} · {w.cluster}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

          </Command.List>

          <div className="flex items-center justify-between border-t border-base-300 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-base-content/45">
            <span>↑↓ navigate · ↵ select · esc close</span>
            <span className="text-primary">serenity ⌘K</span>
          </div>
        </Command>
      </div>
    </div>
  )
}
