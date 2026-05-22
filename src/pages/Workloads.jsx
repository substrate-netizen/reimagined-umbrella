import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { workloads } from '../mocks/workloads.js'
import { SeverityChip } from '../components/common/SeverityChip.jsx'
import { Sparkline } from '../components/common/Sparkline.jsx'
import { timeseries } from '../lib/seed.js'
import { cn } from '../lib/cn.js'

const KIND_FILTERS = ['all', 'training', 'inference', 'batch', 'interactive', 'eval']

export function Workloads() {
  const [filter, setFilter] = useState('all')
  const rows = workloads.filter((w) => filter === 'all' || w.kind === filter)

  return (
    <div className="p-6">
      <header className="mb-5 flex items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">What’s running</h1>
        <div className="font-mono text-xs text-base-content/55">
          {rows.length} of {workloads.length}
        </div>
      </header>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {KIND_FILTERS.map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={cn(
              'rounded-full border px-3 py-1 font-mono text-xs transition',
              filter === k
                ? 'border-primary bg-primary text-primary-content shadow-[0_6px_22px_-12px_rgba(34,197,94,0.55)]'
                : 'border-base-300 bg-base-100 text-base-content/70 hover:border-primary/40 hover:text-primary',
            )}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100">
        <table className="w-full">
          <thead>
            <tr className="border-b border-base-300 font-mono text-[10px] uppercase tracking-widest text-base-content/45">
              <th className="px-4 py-2 text-left">Workload</th>
              <th className="px-4 py-2 text-left">Kind</th>
              <th className="px-4 py-2 text-left">Cluster</th>
              <th className="px-4 py-2 text-left">Devices</th>
              <th className="px-4 py-2 text-left">Runtime</th>
              <th className="px-4 py-2 text-right">Util</th>
              <th className="px-4 py-2">Trend</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((w) => (
              <tr
                key={w.id}
                className="border-b border-base-300 last:border-0 hover:bg-base-200"
              >
                <td className="px-4 py-2 font-mono text-sm">
                  <Link to={`/workloads/${w.id}`} className="hover:underline">
                    {w.name}
                  </Link>
                  {w.alert && (
                    <div className="font-mono text-[10px] text-error/80">
                      {w.alert}
                    </div>
                  )}
                </td>
                <td className="px-4 py-2 font-mono text-xs text-base-content/65">
                  {w.kind}
                </td>
                <td className="px-4 py-2 font-mono text-xs text-base-content/65">
                  {w.cluster}
                </td>
                <td className="px-4 py-2 font-mono text-xs text-base-content/65">
                  {w.devices}
                </td>
                <td className="px-4 py-2 font-mono text-xs text-base-content/65">
                  {w.runtime}
                </td>
                <td className="px-4 py-2 text-right font-mono text-sm tabular-nums">
                  {w.util}%
                </td>
                <td className="px-4 py-2 w-32">
                  <div className="text-base-content/70">
                    <Sparkline
                      data={timeseries(40, `${w.id}:spark`, { base: w.util, amplitude: 18 })}
                    />
                  </div>
                </td>
                <td className="px-4 py-2">
                  <SeverityChip
                    severity={
                      w.status === 'critical'
                        ? 'crit'
                        : w.status === 'warn'
                          ? 'warn'
                          : w.status === 'idle'
                            ? 'info'
                            : 'healthy'
                    }
                  />
                </td>
                <td className="px-4 py-2 text-right">
                  <Link
                    to={`/workloads/${w.id}`}
                    className="text-base-content/50 hover:text-base-content"
                  >
                    <ChevronRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
