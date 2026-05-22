import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ChevronRight, Terminal } from 'lucide-react'
import { detailFor } from '../mocks/workloads.js'
import { LineMetric } from '../components/charts/LineMetric.jsx'
import { Gauge } from '../components/common/Gauge.jsx'
import { LivePill } from '../components/common/LiveDot.jsx'
import { cn } from '../lib/cn.js'

const LEVEL_TONES = {
  INFO: 'text-base-content/70',
  WARN: 'text-warning',
  ERROR: 'text-error',
}

export function WorkloadDetail() {
  const { id } = useParams()
  const detail = useMemo(() => detailFor(id), [id])
  const [filter, setFilter] = useState('all')
  const [gpuIdx, setGpuIdx] = useState(0)

  const logs = detail.logs.filter((l) => {
    if (filter === 'all') return true
    if (filter === 'error') return l.level === 'ERROR'
    if (filter === 'warn') return l.level === 'WARN' || l.level === 'ERROR'
    return true
  })

  const m = detail.metrics
  const gpuCount = parseInt(detail.devices, 10) || 1
  const utilNow = lastValue(m.gpuUtil.series)
  const memUtilNow = lastValue(m.memUtil.series)
  const vramNow = lastValue(m.vram.series)
  const tempNow = lastValue(m.temperature.series)
  const powerNow = lastValue(m.powerDraw.series)
  const fanNow = lastValue(m.fanSpeed.series)

  return (
    <div className="p-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{detail.name}</h1>
          <nav className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-xs text-base-content/70">
            <Link to="/workloads" className="hover:text-base-content">
              Workloads
            </Link>
            <ChevronRight size={12} className="text-base-content/40" />
            <span>{detail.crumbs?.[1] ?? 'workload'}</span>
            <ChevronRight size={12} className="text-base-content/40" />
            <span className="text-base-content">{detail.name}</span>
            <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-base-300 px-2 py-0.5 text-base-content/65">
              {detail.devices} · {detail.cluster}
            </span>
            {detail.badge && (
              <span className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-warning">
                <AlertTriangle size={11} />
                {detail.badge}
              </span>
            )}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GpuSelect count={gpuCount} value={gpuIdx} onChange={setGpuIdx} />
          <button className="inline-flex items-center gap-1.5 rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5 font-mono text-xs hover:border-base-content/40">
            <Terminal size={12} /> Logs
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5 font-mono text-xs hover:border-base-content/40">
            SSH
          </button>
          <LivePill />
        </div>
      </header>

      {/* Static info strip */}
      <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-base-300 bg-base-100 p-3 sm:grid-cols-4 lg:grid-cols-6">
        <InfoCell label="Device" value={deviceName(detail.devices)} />
        <InfoCell label="Count" value={`${gpuCount}× GPU`} />
        <InfoCell label="P-State" value={detail.static.pstate} tone="primary" />
        <InfoCell label="Driver" value={detail.static.driver} mono />
        <InfoCell label="CUDA" value={detail.static.cuda} mono />
        <InfoCell label="VBIOS" value={detail.static.vbios} mono />
      </div>

      {/* Live KPI tiles */}
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <KpiTile
          label="GPU util"
          value={utilNow}
          max={100}
          centerLabel={`${Math.round(utilNow)}%`}
          tone={utilNow >= 95 ? 'warn' : 'ok'}
        />
        <KpiTile
          label="Memory util"
          value={memUtilNow}
          max={100}
          centerLabel={`${Math.round(memUtilNow)}%`}
          tone={memUtilNow >= 85 ? 'warn' : 'ok'}
        />
        <KpiTile
          label="VRAM"
          value={vramNow}
          max={m.vram.total}
          centerLabel={`${vramNow.toFixed(1)}GB`}
          sub={`of ${m.vram.total} GB`}
          tone={vramNow / m.vram.total >= 0.9 ? 'error' : vramNow / m.vram.total >= 0.8 ? 'warn' : 'ok'}
        />
        <KpiTile
          label="Temperature"
          value={tempNow}
          max={100}
          centerLabel={`${Math.round(tempNow)}°C`}
          tone={tempNow >= 85 ? 'error' : tempNow >= 75 ? 'warn' : 'ok'}
        />
        <KpiTile
          label="Power"
          value={powerNow}
          max={m.powerDraw.tdp}
          centerLabel={`${Math.round(powerNow)}W`}
          sub={`of ${m.powerDraw.tdp} W`}
          tone={powerNow / m.powerDraw.tdp >= 0.95 ? 'error' : powerNow / m.powerDraw.tdp >= 0.85 ? 'warn' : 'ok'}
        />
        <KpiTile
          label="Fan speed"
          value={fanNow}
          max={100}
          centerLabel={`${Math.round(fanNow)}%`}
          tone="ok"
        />
      </div>

      {/* Throttle reasons + event timeline */}
      <div className="mb-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <ThrottlePanel reasons={detail.throttle} />
        <div className="rounded-xl border border-base-300 bg-base-100 p-4 lg:col-span-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
            Event timeline
          </div>
          <ul className="mt-2 flex flex-col">
            {detail.timeline.map((e, i) => (
              <li
                key={i}
                className="flex items-start gap-2 border-b border-base-300 py-2 last:border-0"
              >
                <span className="w-14 shrink-0 font-mono text-xs text-base-content/55">
                  {e.t}
                </span>
                <span
                  className={cn(
                    'mt-1 inline-block h-2 w-2 shrink-0 rounded-full',
                    e.kind === 'crit'
                      ? 'bg-error'
                      : e.kind === 'warn'
                        ? 'bg-warning'
                        : 'bg-base-300',
                  )}
                />
                <span className="font-mono text-xs text-base-content/85">
                  {e.msg}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Errors + per-process row */}
      <div className="mb-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <ErrorsPanel errors={detail.errors} />
        <ProcessTable processes={detail.processes} vramTotal={m.vram.total} />
      </div>

      {/* Time series grid */}
      <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <MetricPanel m={m.gpuUtil} thresholds={[{ y: 95, label: 'sat', tone: 'warning' }]} />
        <MetricPanel m={m.memUtil} thresholds={[{ y: 85, label: 'warn', tone: 'warning' }]} />
        <MetricPanel
          m={m.vram}
          oomIndex={m.vram.oomIndex}
          thresholds={[{ y: m.vram.total * 0.9, label: '90%', tone: 'error' }]}
        />
        <MetricPanel
          m={m.temperature}
          thresholds={[
            { y: 75, label: 'warn', tone: 'warning' },
            { y: 85, label: 'crit', tone: 'error' },
          ]}
        />
        <MetricPanel
          m={m.powerDraw}
          thresholds={[
            { y: m.powerDraw.tdp * 0.85, label: 'warn', tone: 'warning' },
            { y: m.powerDraw.tdp * 0.95, label: 'TDP', tone: 'error' },
          ]}
        />
        <MetricPanel m={m.fanSpeed} />
      </div>

      {/* Clock speeds row */}
      <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricPanel m={m.smClock} />
        <MetricPanel m={m.memClock} />
        <MetricPanel m={m.graphicsClock} />
        <MetricPanel m={m.videoClock} />
      </div>

      {/* Logs */}
      <div className="rounded-xl border border-base-300 bg-base-100">
        <div className="flex items-center justify-between border-b border-base-300 p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
            Logs
          </div>
          <div className="flex items-center gap-1">
            {['all', 'error', 'warn'].map((k) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={cn(
                  'rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest transition',
                  filter === k
                    ? 'bg-primary text-primary-content'
                    : 'text-base-content/60 hover:text-primary',
                )}
              >
                {k}
              </button>
            ))}
            <LivePill className="ml-2" />
          </div>
        </div>
        <pre className="max-h-72 overflow-auto p-3 font-code text-[11px] leading-relaxed">
          {logs.map((l, i) => (
            <div key={i} className={cn('flex gap-3', LEVEL_TONES[l.level])}>
              <span className="shrink-0 text-base-content/50">{l.t}</span>
              <span className="w-12 shrink-0 font-semibold">{l.level}</span>
              <span className="break-all">{l.msg}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  )
}

function GpuSelect({ count, value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5 font-mono text-xs text-base-content/80 hover:border-base-content/40 focus:border-base-content focus:outline-none"
    >
      {Array.from({ length: count }, (_, i) => (
        <option key={i} value={i}>
          gpu-{i}
        </option>
      ))}
    </select>
  )
}

function InfoCell({ label, value, tone, mono }) {
  return (
    <div className="flex flex-col">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        {label}
      </div>
      <div
        className={cn(
          'mt-1 truncate text-sm',
          mono && 'font-code',
          tone === 'primary' && 'text-primary font-semibold',
        )}
        title={value}
      >
        {value}
      </div>
    </div>
  )
}

function KpiTile({ label, value, max = 100, centerLabel, sub, tone = 'ok' }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-base-300 bg-base-100 p-3">
      <div className="self-start font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        {label}
      </div>
      <Gauge
        value={value}
        max={max}
        size={104}
        thickness={8}
        tone={tone}
        label={centerLabel}
        className="mt-1"
      />
      {sub && (
        <div className="mt-1 font-mono text-[10px] text-base-content/55">{sub}</div>
      )}
    </div>
  )
}

function ThrottlePanel({ reasons }) {
  const activeCount = reasons.filter((r) => r.active).length
  return (
    <div className="rounded-xl border border-base-300 bg-base-100 p-4">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Throttle reasons
        </div>
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 font-mono text-[10px]',
            activeCount > 0
              ? 'border-warning/40 bg-warning/10 text-warning'
              : 'border-base-300 text-base-content/55',
          )}
        >
          {activeCount} active
        </span>
      </div>
      <ul className="mt-2">
        {reasons.map((r) => (
          <li
            key={r.name}
            className="flex items-center justify-between py-1.5 font-mono text-xs"
          >
            <span className="text-base-content/75">{r.name}</span>
            <span
              className={cn(
                'inline-flex items-center gap-1 text-[10px] uppercase tracking-widest',
                r.active ? 'text-warning' : 'text-base-content/45',
              )}
            >
              <span
                className={cn(
                  'inline-block h-1.5 w-1.5 rounded-full',
                  r.active ? 'bg-warning' : 'bg-base-300',
                )}
              />
              {r.active ? 'active' : 'idle'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ErrorsPanel({ errors }) {
  if (!errors) return null
  const { sbe, dbeCorrected, dbeUncorrected, xid } = errors
  const hasXid = xid?.last != null
  const dbeBad = dbeUncorrected.aggregate > 0 || dbeUncorrected.volatile > 0
  return (
    <div className="rounded-xl border border-base-300 bg-base-100 p-4">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Errors
        </div>
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 font-mono text-[10px]',
            hasXid || dbeBad
              ? 'border-error/40 bg-error/10 text-error'
              : 'border-base-300 text-base-content/55',
          )}
        >
          {hasXid ? `XID ${xid.last}` : dbeBad ? 'DBE' : 'clean'}
        </span>
      </div>
      <ul className="mt-2 divide-y divide-base-300">
        <ErrorRow
          label="ECC SBE (corrected)"
          volatile={sbe.volatile}
          aggregate={sbe.aggregate}
          tone={sbe.volatile > 20 ? 'warn' : 'ok'}
        />
        <ErrorRow
          label="ECC DBE corrected"
          volatile={dbeCorrected.volatile}
          aggregate={dbeCorrected.aggregate}
          tone={dbeCorrected.aggregate > 0 ? 'warn' : 'ok'}
        />
        <ErrorRow
          label="ECC DBE uncorrected"
          volatile={dbeUncorrected.volatile}
          aggregate={dbeUncorrected.aggregate}
          tone={dbeBad ? 'error' : 'ok'}
        />
        <li className="flex items-start justify-between gap-2 py-1.5 font-mono text-xs">
          <span className="text-base-content/75">XID code</span>
          <span
            className={cn(
              'text-right tabular-nums',
              hasXid ? 'text-error' : 'text-base-content/45',
            )}
          >
            {hasXid ? (
              <>
                <span className="font-semibold">XID {xid.last}</span>
                <span className="ml-2 text-[10px] text-base-content/55">
                  @ {xid.lastAt} · {xid.countDay} in 24h
                </span>
              </>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-widest">none</span>
            )}
          </span>
        </li>
      </ul>
    </div>
  )
}

function ErrorRow({ label, volatile, aggregate, tone }) {
  return (
    <li className="flex items-center justify-between py-1.5 font-mono text-xs">
      <span className="text-base-content/75">{label}</span>
      <span
        className={cn(
          'text-right tabular-nums',
          tone === 'error'
            ? 'text-error'
            : tone === 'warn'
              ? 'text-warning'
              : 'text-base-content/65',
        )}
      >
        <span className="font-semibold">{volatile}</span>
        <span className="ml-2 text-[10px] text-base-content/55">
          ({aggregate.toLocaleString()} total)
        </span>
      </span>
    </li>
  )
}

function ProcessTable({ processes, vramTotal }) {
  if (!processes || processes.length === 0) return null
  const totalMem = processes.reduce((s, p) => s + p.memory, 0)
  return (
    <div className="rounded-xl border border-base-300 bg-base-100 p-4 lg:col-span-2">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Processes
        </div>
        <span className="font-mono text-[10px] text-base-content/55">
          {processes.length} · {totalMem.toFixed(1)} GB used
        </span>
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-base-300 font-mono text-[10px] uppercase tracking-widest text-base-content/45">
              <th className="px-2 py-1.5 text-right">PID</th>
              <th className="px-2 py-1.5 text-left">Process</th>
              <th className="px-2 py-1.5 text-left">User</th>
              <th className="px-2 py-1.5 text-right">Memory</th>
              <th className="px-2 py-1.5">Memory %</th>
              <th className="px-2 py-1.5 text-right">Util</th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p) => {
              const memPct = vramTotal > 0 ? (p.memory / vramTotal) * 100 : 0
              return (
                <tr
                  key={p.pid}
                  className="border-b border-base-300 last:border-0 hover:bg-base-200"
                >
                  <td className="px-2 py-1.5 text-right font-code text-xs tabular-nums text-base-content/65">
                    {p.pid}
                  </td>
                  <td className="px-2 py-1.5 font-code text-xs">{p.name}</td>
                  <td className="px-2 py-1.5 font-mono text-[11px] text-base-content/65">
                    {p.user}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono text-xs tabular-nums">
                    {p.memory.toFixed(1)} GB
                  </td>
                  <td className="px-2 py-1.5 w-32">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-base-200">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${Math.max(1, Math.min(100, memPct))}%` }}
                        />
                      </div>
                      <span className="w-9 text-right font-mono text-[10px] text-base-content/55 tabular-nums">
                        {memPct.toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono text-xs tabular-nums">
                    {p.util}%
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function MetricPanel({ m, oomIndex, thresholds }) {
  return (
    <div className="rounded-xl border border-base-300 bg-base-100 p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
            {m.label} · {m.unit}
          </div>
          {m.sub && (
            <div className="font-mono text-[10px] text-base-content/55">
              {m.sub}
            </div>
          )}
        </div>
        {m.peak && (
          <div className="font-mono text-sm text-base-content">{m.peak}</div>
        )}
      </div>
      <LineMetric
        data={m.series}
        height={110}
        oomIndex={oomIndex}
        thresholds={thresholds}
      />
    </div>
  )
}

function lastValue(series) {
  if (!series || series.length === 0) return 0
  return Number(series[series.length - 1].v) || 0
}

function deviceName(devices) {
  const m = devices?.match(/H100|A100|L40S|GPU|VM/i)
  return m ? m[0].toUpperCase() : devices
}
