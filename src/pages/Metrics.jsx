import { useState } from 'react'
import { Plus, Play } from 'lucide-react'
import { LineMulti } from '../components/charts/LineMulti.jsx'
import { Sparkline } from '../components/common/Sparkline.jsx'
import { metricsExplorerDefault, smallCharts } from '../mocks/metrics.js'
import { cn } from '../lib/cn.js'

const GROUP_TAGS = ['workload', 'provider', 'device', 'cluster']

export function Metrics() {
  const [query, setQuery] = useState(metricsExplorerDefault.query)
  const [mode, setMode] = useState('visual')
  const series = metricsExplorerDefault.series

  return (
    <div className="p-6">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Metrics</h1>
        <p className="mt-1 text-sm text-base-content/55">
          PromQL · normalized schema across providers
        </p>
      </header>

      <div className="rounded-xl border border-base-300 bg-base-100 p-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Query
        </div>
        <div className="mt-2 flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 rounded-md border border-base-300 bg-base-100 px-3 py-2 font-code text-sm focus:border-base-content focus:outline-none"
          />
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-md border border-base-300 bg-base-100 px-2 py-2 font-mono text-xs"
          >
            <option value="visual">visual</option>
            <option value="raw">raw</option>
          </select>
          <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 font-mono text-xs text-primary-content hover:bg-primary/90">
            <Play size={12} /> Run
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {GROUP_TAGS.map((tag) => (
            <button
              key={tag}
              className="inline-flex items-center rounded-full border border-base-300 bg-base-100 px-3 py-1 font-mono text-xs text-base-content/70 hover:border-base-content/40 hover:text-base-content"
            >
              {tag}
            </button>
          ))}
          <button className="inline-flex items-center gap-1 rounded-full border border-dashed border-base-content/30 px-3 py-1 font-mono text-xs text-base-content/55">
            <Plus size={10} /> group by
          </button>
          <span className="ml-auto font-mono text-[11px] text-base-content/55">
            last 6h · 30s step
          </span>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-base-300 bg-base-100 p-4">
        <div className="flex items-center justify-between">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
            GPU utilization · by workload
          </div>
          <span className="font-mono text-[11px] text-base-content/55">
            {series.length} series
          </span>
        </div>

        <LineMulti series={series} className="mt-2" />

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-base-content/60">
          {series.map((s, i) => (
            <Legend key={s.name} name={s.name} latest={s.latest} style={s.style} idx={i} />
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        {smallCharts.map((c) => (
          <div
            key={c.id}
            className="rounded-xl border border-base-300 bg-base-100 p-4"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
              {c.label}
            </div>
            <div className="mt-3 h-20 text-base-content/85">
              <Sparkline data={c.data} height={80} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Legend({ name, latest, style, idx }) {
  const dash = style === 'dashed' ? '— —' : style === 'dotted' ? '· · ·' : '——'
  return (
    <span className={cn('inline-flex items-center gap-1.5', idx === 0 && 'text-base-content')}>
      <span className="font-mono">{dash}</span>
      {name} {latest != null && <span className="tabular-nums">{latest}%</span>}
    </span>
  )
}
