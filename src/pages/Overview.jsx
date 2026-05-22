import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, CloudOff, Plus } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { KpiCard } from '../components/common/KpiCard.jsx'
import { FleetHexGrid, FleetLegend } from '../components/common/FleetHexGrid.jsx'
import { SeverityChip } from '../components/common/SeverityChip.jsx'
import { MiniArea } from '../components/charts/MiniArea.jsx'
import { StackedKindArea } from '../components/charts/StackedKindArea.jsx'
import { StatusDonut } from '../components/charts/StatusDonut.jsx'
import { ConnectClusterModal } from '../components/onboarding/ConnectClusterModal.jsx'
import { FleetScenarioToggle } from '../components/dev/FleetScenarioToggle.jsx'
import { useUiStore } from '../lib/store.js'
import { scenarioFor } from '../mocks/scenarios.js'
import { LogoMark } from '../components/layout/Logo.jsx'
import { cn } from '../lib/cn.js'

export function Overview() {
  const hasClusters = useUiStore((s) => s.hasClusters)
  const openConnectModal = useUiStore((s) => s.openConnectModal)
  const connectModalOpen = useUiStore((s) => s.connectModalOpen)
  const fleetScenario = useUiStore((s) => s.fleetScenario)

  const data = useMemo(() => scenarioFor(fleetScenario), [fleetScenario])

  // First time the user lands on Overview without clusters, surface the modal
  // (only in the empty scenario — otherwise we'd nag every reload in dev).
  useEffect(() => {
    if (!hasClusters && !connectModalOpen && data.isEmpty) openConnectModal()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.isEmpty])

  return (
    <div className="relative">
      <ConnectClusterModal />
      <FleetScenarioToggle />

      <div className="p-6">
        <header className="mb-5">
          <h1 className="text-2xl font-semibold tracking-tight">
            Dashboard
          </h1>
        </header>

        {data.isEmpty ? (
          <EmptyState onConnect={openConnectModal} />
        ) : (
          <PopulatedDashboard data={data} />
        )}
      </div>
    </div>
  )
}

function PopulatedDashboard({ data }) {
  const { kpis, alerts, workloads, fleet, devices, top5 } = data
  const enrichedNodes = devices
  const topWorkloads = [...workloads]
    .sort((a, b) => b.util - a.util)
    .slice(0, 5)
  const recentAlerts = alerts.slice(0, 3)
  const openCount = alerts.filter(
    (a) => a.severity === 'crit' || a.severity === 'latency',
  ).length

  const vramPct = fleet.vramTotal > 0 ? Math.round((fleet.vramUsed / fleet.vramTotal) * 100) : 0
  const powerKw = fleet.powerNow / 1000
  const tdpKw = fleet.tdpTotal / 1000
  const powerPct = fleet.tdpTotal > 0 ? Math.round((fleet.powerNow / fleet.tdpTotal) * 100) : 0

  return (
    <>
      <div
        data-tour="kpis"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      >
        <KpiCard
          label="Fleet online"
          value={kpis.gpusOnline.value}
          sub={`of ${kpis.gpusOnline.of} · ${kpis.gpusOnline.degraded} degraded`}
          pill="healthy"
          pillTone="healthy"
          accent
        />
        <KpiCard
          label="Workloads"
          value={kpis.workloads.value}
          sub={`${kpis.workloads.running} running · ${kpis.workloads.queued} queued`}
          pill={kpis.workloads.delta}
          pillTone="positive"
        />
        <KpiCard
          label="Open alerts"
          value={kpis.openAlerts.value}
          sub={`${kpis.openAlerts.critical} critical · ${kpis.openAlerts.warn} warn`}
          pillTone="critical"
        />
        <KpiCard
          label="Fleet memory"
          value={`${fleet.vramUsed.toFixed(0)} GiB`}
          sub={`of ${fleet.vramTotal} GiB · ${vramPct}%`}
          pill={`${vramPct}%`}
          pillTone={vramPct >= 85 ? 'critical' : 'neutral'}
        />
        <KpiCard
          label="Fleet power"
          value={powerKw >= 10 ? `${powerKw.toFixed(0)} kW` : `${powerKw.toFixed(1)} kW`}
          sub={`of ${tdpKw.toFixed(0)} kW TDP · ${powerPct}%`}
          pill={`${powerPct}%`}
          pillTone={powerPct >= 85 ? 'critical' : 'neutral'}
        />
        <KpiCard
          label="MIG instances"
          value={fleet.migInstances}
          sub={`across ${fleet.migNodes} partitioned device${fleet.migNodes === 1 ? '' : 's'}`}
          pill={fleet.migNodes > 0 ? 'partitioned' : 'off'}
          pillTone={fleet.migNodes > 0 ? 'positive' : 'neutral'}
        />
      </div>

      <TrendsRow data={data} />

      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <FleetHealthPanel devices={enrichedNodes} />

        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-base-300 bg-base-100 p-4">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
                Recent alerts
              </div>
              <span className="rounded-full border border-base-300 px-2 py-0.5 font-mono text-[10px] text-base-content/60">
                {openCount} open
              </span>
            </div>
            <ul className="mt-2 flex flex-col divide-y divide-base-300">
              {recentAlerts.map((a) => (
                <li key={a.id} className="flex items-start gap-2 py-2">
                  <SeverityChip severity={a.severity} className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-[12px] text-base-content">
                      {a.title}
                    </div>
                    <div className="truncate font-mono text-[10px] text-base-content/55">
                      {a.age} ago
                    </div>
                  </div>
                  <Link
                    to="/alerts"
                    className="text-base-content/50 hover:text-base-content"
                    aria-label="View alert"
                  >
                    <ChevronRight size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Top5Panel top5={top5} />

      <div className="mt-4 rounded-xl border border-base-300 bg-base-100">
        <div className="flex items-center justify-between border-b border-base-300 p-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
            Top workloads · by util
          </div>
          <Link
            to="/workloads"
            className="font-mono text-[11px] text-base-content/55 hover:text-base-content"
          >
            view all
          </Link>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-base-300 font-mono text-[10px] uppercase tracking-widest text-base-content/45">
              <th className="px-4 py-2 text-left">Workload</th>
              <th className="px-4 py-2 text-left">Cluster</th>
              <th className="px-4 py-2 text-left">Devices</th>
              <th className="px-4 py-2 text-right">Util</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {topWorkloads.map((w) => (
              <tr
                key={w.id}
                className="border-b border-base-300 last:border-0 hover:bg-base-200"
              >
                <td className="px-4 py-2 font-mono text-sm">{w.name}</td>
                <td className="px-4 py-2 font-mono text-xs text-base-content/65">
                  {w.cluster}
                </td>
                <td className="px-4 py-2 font-mono text-xs text-base-content/65">
                  {w.devices}
                </td>
                <td className="px-4 py-2 text-right font-mono text-sm tabular-nums">
                  {w.util}%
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

      <DevicesTable devices={devices} />
    </>
  )
}

// ---- Fleet health (hex grid + group/color toggles) -----------------------

const GROUP_BY_OPTIONS = [
  { value: 'flat', label: 'none' },
  { value: 'status', label: 'status' },
  { value: 'cluster', label: 'cluster' },
  { value: 'role', label: 'role' },
]

const COLOR_BY_OPTIONS = [
  { value: 'status', label: 'status' },
  { value: 'util', label: 'util' },
]

function FleetHealthPanel({ devices }) {
  const [groupBy, setGroupBy] = useState('flat')
  const [colorBy, setColorBy] = useState('status')

  return (
    <div
      data-tour="hexgrid"
      className="rounded-xl border border-base-300 bg-base-100 p-4 lg:col-span-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Fleet health
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-base-content/55">
          <SegmentedControl label="group" value={groupBy} options={GROUP_BY_OPTIONS} onChange={setGroupBy} />
          <SegmentedControl label="color" value={colorBy} options={COLOR_BY_OPTIONS} onChange={setColorBy} />
          <span>{devices.length} nodes · util now</span>
        </div>
      </div>
      <div className="mt-2 h-72 overflow-hidden">
        <FleetHexGrid nodes={devices} groupBy={groupBy} colorBy={colorBy} />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <RoleLegend />
        {colorBy === 'util' ? <UtilHeatLegend /> : <FleetLegend />}
      </div>
    </div>
  )
}

function SegmentedControl({ label, value, options, onChange }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="uppercase tracking-widest text-base-content/40">{label}</span>
      <span className="inline-flex overflow-hidden rounded-full border border-base-300">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              'px-2 py-0.5 transition',
              value === o.value
                ? 'bg-primary text-primary-content'
                : 'bg-base-100 text-base-content/55 hover:text-base-content',
            )}
          >
            {o.label}
          </button>
        ))}
      </span>
    </span>
  )
}

function RoleLegend() {
  return (
    <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-base-content/55">
      <LegendLetter letter="P" label="pod" />
      <LegendLetter letter="M" label="MIG" />
      <LegendLetter letter="G" label="generic" />
    </span>
  )
}

function LegendLetter({ letter, label }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm border border-base-300 font-mono text-[9px] text-base-content/75">
        {letter}
      </span>
      {label}
    </span>
  )
}

function UtilHeatLegend() {
  const stops = [
    { c: 'rgba(34,197,94,0.10)', label: '<20%' },
    { c: 'rgba(34,197,94,0.22)', label: '20–50' },
    { c: 'rgba(34,197,94,0.38)', label: '50–75' },
    { c: 'rgba(217,119,6,0.55)', label: '75–90' },
    { c: 'rgba(220,38,38,0.75)', label: '>90' },
  ]
  return (
    <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-base-content/55">
      {stops.map((s) => (
        <span key={s.label} className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-4 rounded-sm border border-base-300" style={{ background: s.c }} />
          <span>{s.label}</span>
        </span>
      ))}
    </span>
  )
}

// ---- Top-5 GPU performance panel ----------------------------------------

const TOP5_COLORS = [
  'var(--color-primary)',
  '#16a34a',
  '#0ea5e9',
  '#d97706',
  '#dc2626',
]

function Top5Panel({ top5 }) {
  if (!top5 || !top5.legend || top5.legend.length === 0) return null
  const palette = top5.legend.map((_, i) => TOP5_COLORS[i % TOP5_COLORS.length])
  return (
    <section className="mt-4 rounded-xl border border-base-300 bg-base-100 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Top 5 devices · performance summary
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-base-content/60">
          {top5.legend.map((d, i) => (
            <span key={d.id} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ background: palette[i] }}
              />
              <span className="font-code">{d.id}</span>
              <span className="text-base-content/45">{d.model}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MiniMultiPanel title="Utilization · %" series={top5.metrics.util} palette={palette} domain={[0, 100]} suffix="%" />
        <MiniMultiPanel title="VRAM · % used" series={top5.metrics.vramPct} palette={palette} domain={[0, 100]} suffix="%" />
        <MiniMultiPanel title="Temperature · °C" series={top5.metrics.temp} palette={palette} domain={[30, 100]} suffix="°C" />
        <MiniMultiPanel title="SM Active · %" series={top5.metrics.smActive} palette={palette} domain={[0, 100]} suffix="%" />
      </div>
    </section>
  )
}

function MiniMultiPanel({ title, series, palette, domain, suffix }) {
  // Merge per-device series into recharts-friendly rows keyed by index.
  const length = Math.min(...series.map((s) => s.data.length))
  const merged = []
  for (let i = 0; i < length; i++) {
    const row = { t: i }
    series.forEach((s, idx) => {
      row[`d${idx}`] = s.data[i].v
    })
    merged.push(row)
  }
  return (
    <div className="rounded-lg border border-base-300 bg-base-200/30 p-3">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/45">
        {title}
      </div>
      <div className="mt-2 h-24 w-full">
        <ResponsiveContainer>
          <LineChart data={merged} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="currentColor" strokeOpacity={0.06} vertical={false} />
            <XAxis dataKey="t" hide />
            <YAxis hide domain={domain} />
            <Tooltip
              cursor={{ stroke: 'currentColor', strokeOpacity: 0.2 }}
              contentStyle={{
                background: 'var(--color-base-100)',
                border: '1px solid var(--color-base-300)',
                fontSize: 10,
                fontFamily: 'ui-monospace',
              }}
              formatter={(v) => [`${v}${suffix}`, '']}
              labelFormatter={() => ''}
            />
            {series.map((s, idx) => (
              <Line
                key={s.id}
                type="monotone"
                dataKey={`d${idx}`}
                name={s.id}
                stroke={palette[idx]}
                strokeWidth={1.4}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function DevicesTable({ devices }) {
  const [filter, setFilter] = useState('all')
  const models = useMemo(() => {
    const set = new Set(devices.map((d) => d.model))
    return ['all', ...Array.from(set).sort()]
  }, [devices])
  const rows = filter === 'all' ? devices : devices.filter((d) => d.model === filter)

  return (
    <div className="mt-4 rounded-xl border border-base-300 bg-base-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 p-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Devices · inventory
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {models.map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={cn(
                'rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest transition',
                filter === k
                  ? 'border-primary bg-primary text-primary-content'
                  : 'border-base-300 text-base-content/60 hover:border-primary/40 hover:text-primary',
              )}
            >
              {k}
            </button>
          ))}
          <span className="ml-2 font-mono text-[11px] text-base-content/55">
            {rows.length} of {devices.length}
          </span>
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto">
        <table className="w-full">
          <thead className="sticky top-0 bg-base-100">
            <tr className="border-b border-base-300 font-mono text-[10px] uppercase tracking-widest text-base-content/45">
              <th className="px-4 py-2 text-left">Device</th>
              <th className="px-4 py-2 text-left">Model</th>
              <th className="px-4 py-2 text-left">Cluster</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-right">Util</th>
              <th className="px-4 py-2 text-right">Memory</th>
              <th className="px-4 py-2 text-right">Temp</th>
              <th className="px-4 py-2 text-right">Power</th>
              <th className="px-4 py-2 text-left">Workload</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr
                key={d.id}
                className="border-b border-base-300 last:border-0 hover:bg-base-200"
              >
                <td className="px-4 py-1.5 font-mono text-xs">{d.id}</td>
                <td className="px-4 py-1.5 font-mono text-xs text-base-content/65">
                  {d.model}
                </td>
                <td className="px-4 py-1.5 font-mono text-xs text-base-content/65">
                  {d.cluster}
                </td>
                <td className="px-4 py-1.5">
                  <StatusDot status={d.status} />
                </td>
                <td className="px-4 py-1.5 text-right font-mono text-xs tabular-nums">
                  {d.util}%
                </td>
                <td className="px-4 py-1.5 text-right font-mono text-xs tabular-nums text-base-content/75">
                  {d.vramUsed.toFixed(1)}/{d.vramTotal} GB
                </td>
                <td
                  className={cn(
                    'px-4 py-1.5 text-right font-mono text-xs tabular-nums',
                    d.temp >= 85 ? 'text-error' : d.temp >= 75 ? 'text-warning' : 'text-base-content/75',
                  )}
                >
                  {d.temp}°C
                </td>
                <td
                  className={cn(
                    'px-4 py-1.5 text-right font-mono text-xs tabular-nums',
                    d.power / d.tdp >= 0.95 ? 'text-error' : d.power / d.tdp >= 0.85 ? 'text-warning' : 'text-base-content/75',
                  )}
                >
                  {d.power} W
                </td>
                <td className="px-4 py-1.5 font-mono text-xs text-base-content/65">
                  {d.workload ? (
                    <Link to={`/workloads/${d.workload}`} className="hover:text-base-content">
                      {d.workload}
                    </Link>
                  ) : (
                    <span className="text-base-content/40">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatusDot({ status }) {
  const tone =
    status === 'critical' || status === 'down'
      ? { dot: 'bg-error', label: 'down' }
      : status === 'idle' || status === 'unknown'
        ? { dot: 'bg-base-300', label: 'idle' }
        : status === 'hot'
          ? { dot: 'bg-primary', label: 'hot' }
          : { dot: 'bg-primary/60', label: 'healthy' }
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-base-content/65">
      <span className={cn('inline-block h-1.5 w-1.5 rounded-full', tone.dot)} />
      {tone.label}
    </span>
  )
}

function EmptyState({ onConnect }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-base-300 bg-base-100">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center px-6 py-16 text-center">
        <LogoMark size={56} className="drop-shadow-[0_12px_40px_rgba(34,197,94,0.25)]" />
        <h2 className="mt-6 text-2xl font-semibold tracking-tight">
          No clusters reporting yet
        </h2>
        <p className="mt-2 max-w-md text-base-content/65">
          Connect a managed cluster, attach an existing host with the
          agent, or invite a teammate to set things up. Telemetry shows up
          within 60 seconds.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={onConnect}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 font-mono text-xs text-primary-content hover:bg-primary/90"
          >
            <Plus size={12} /> Connect first cluster
          </button>
          <Link
            to="/team"
            className="inline-flex items-center gap-1.5 rounded-md border border-base-300 px-3.5 py-2 font-mono text-xs hover:border-primary/40 hover:text-primary"
          >
            Invite a teammate
          </Link>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 gap-3 border-t border-base-300 bg-base-100/50 p-6 sm:grid-cols-3">
        <EmptyStat label="Fleet online" />
        <EmptyStat label="Workloads" />
        <EmptyStat label="Open alerts" />
      </div>

      <div className="relative z-10 flex items-center gap-3 border-t border-base-300 p-6 text-base-content/55">
        <CloudOff size={18} />
        <span className="font-mono text-xs">
          Waiting for the first agent heartbeat…
        </span>
      </div>
    </div>
  )
}

function EmptyStat({ label }) {
  return (
    <div className="rounded-xl border border-dashed border-base-300 bg-base-100/40 p-4">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        {label}
      </div>
      <div className="mt-1 text-4xl font-semibold tracking-tight text-base-content/30">
        —
      </div>
      <div className="mt-3 font-mono text-[11px] text-base-content/40">
        no data yet
      </div>
    </div>
  )
}

// --- Grafana-style trends row -------------------------------------------

function TrendsRow({ data }) {
  const util = data.fleetUtilSeries
  const kindSeries = data.workloadsKindSeries
  const mix = data.statusMix
  const mem = data.memoryUtilSeries ?? []
  const power = data.fleetPowerSeries ?? []
  const tdpKw = (data.fleet?.tdpTotal ?? 0) / 1000

  const utilCurrent = util.length ? util[util.length - 1].v : 0
  const utilAvg =
    util.length
      ? Math.round(util.reduce((s, p) => s + p.v, 0) / util.length)
      : 0

  const kindLatest = kindSeries.length
    ? kindSeries[kindSeries.length - 1]
    : { training: 0, inference: 0, batch: 0, eval: 0 }
  const activeNow =
    kindLatest.training + kindLatest.inference + kindLatest.batch + kindLatest.eval

  const donutData = [
    { name: 'Up', value: mix.up, color: 'var(--color-primary)' },
    { name: 'Down', value: mix.down, color: 'var(--color-error)' },
    { name: 'Unknown', value: mix.unknown, color: 'var(--color-base-300)' },
  ].filter((d) => d.value > 0)
  const donutTotal = mix.up + mix.down + mix.unknown
  const upPct = donutTotal ? Math.round((mix.up / donutTotal) * 100) : 0

  const memCurrent = mem.length ? mem[mem.length - 1].v : 0
  const memAvg = mem.length
    ? Math.round(mem.reduce((s, p) => s + p.v, 0) / mem.length)
    : 0

  const powerCurrent = power.length ? power[power.length - 1].v : 0
  const powerAvg = power.length
    ? Math.round(power.reduce((s, p) => s + p.v, 0) / power.length)
    : 0
  const powerUnit = powerCurrent >= 10 ? 'kW' : (powerCurrent === 0 ? 'kW' : 'kW')
  const fmtPower = (v) => (v >= 10 ? v.toFixed(0) : v.toFixed(1))

  return (
    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      {/* Fleet util · last 6h */}
      <Panel
        title="Fleet util · 6h"
        right={<span>avg {utilAvg}%</span>}
        bigValue={`${Math.round(utilCurrent)}%`}
        bigSub="now"
      >
        {util.length > 0 ? (
          <MiniArea
            data={util}
            formatter={(v) => [`${v}%`, 'util']}
            height="fill"
          />
        ) : (
          <EmptyChart />
        )}
      </Panel>

      {/* Active workloads · 24h, stacked by kind */}
      <Panel
        title="Active workloads · 24h"
        right={<KindLegend />}
        bigValue={activeNow}
        bigSub={`training ${kindLatest.training} · inference ${kindLatest.inference}`}
      >
        {kindSeries.length > 0 ? (
          <StackedKindArea data={kindSeries} height="fill" />
        ) : (
          <EmptyChart />
        )}
      </Panel>

      {/* Fleet power · 6h */}
      <Panel
        title="Fleet power · 6h"
        right={<span>avg {fmtPower(powerAvg)} {powerUnit}</span>}
        bigValue={power.length ? `${fmtPower(powerCurrent)} ${powerUnit}` : null}
        bigSub={power.length ? `of ${tdpKw.toFixed(0)} kW TDP` : null}
      >
        {power.length > 0 ? (
          <MiniArea
            data={power}
            formatter={(v) => [`${fmtPower(v)} ${powerUnit}`, 'power']}
            gradientId="power-area"
            height="fill"
          />
        ) : (
          <EmptyChart />
        )}
      </Panel>

      {/* Right column — memory util trend above status donut */}
      <div className="flex flex-col gap-3">
        <Panel
          title="Avg memory util · 6h"
          right={<span>avg {memAvg}%</span>}
          bigValue={mem.length ? `${Math.round(memCurrent)}%` : null}
          bigSub={mem.length ? 'now' : null}
        >
          {mem.length > 0 ? (
            <MiniArea
              data={mem}
              formatter={(v) => [`${v}%`, 'mem']}
              gradientId="mem-area"
              height={72}
            />
          ) : (
            <EmptyChart />
          )}
        </Panel>

        <Panel
          title="Fleet status mix"
          right={<span>{upPct}% up</span>}
          bigValue={null}
        >
          {donutData.length > 0 ? (
            <>
              <StatusDonut data={donutData} total={donutTotal} label="online" />
              <div className="mt-2 flex justify-between font-mono text-[10px] text-base-content/65">
                <DonutLegendDot color="bg-primary" label={`${mix.up} up`} />
                {mix.down > 0 && (
                  <DonutLegendDot color="bg-error" label={`${mix.down} down`} />
                )}
                {mix.unknown > 0 && (
                  <DonutLegendDot
                    color="bg-base-300"
                    label={`${mix.unknown} unknown`}
                  />
                )}
              </div>
            </>
          ) : (
            <EmptyChart />
          )}
        </Panel>
      </div>
    </div>
  )
}

function Panel({ title, right, bigValue, bigSub, children }) {
  return (
    <div className="flex flex-col rounded-xl border border-base-300 bg-base-100 p-4">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          {title}
        </div>
        <div className="font-mono text-[10px] text-base-content/55">
          {right}
        </div>
      </div>
      {bigValue !== null && bigValue !== undefined && (
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">
            {bigValue}
          </span>
          {bigSub && (
            <span className="truncate font-mono text-[10px] text-base-content/55">
              {bigSub}
            </span>
          )}
        </div>
      )}
      <div className="mt-2 min-h-0 flex-1">{children}</div>
    </div>
  )
}

function KindLegend() {
  return (
    <span className="flex items-center gap-1.5">
      <Dot opacity={1} /> train
      <Dot opacity={0.55} /> inf
      <Dot opacity={0.3} /> batch
    </span>
  )
}

function Dot({ opacity }) {
  return (
    <span
      className="inline-block h-2 w-2 rounded-[1px] bg-primary"
      style={{ opacity }}
    />
  )
}

function DonutLegendDot({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-2 w-2 rounded-sm ${color}`} />
      {label}
    </span>
  )
}

function EmptyChart() {
  return (
    <div className="flex h-16 items-center justify-center font-mono text-[10px] uppercase tracking-widest text-base-content/40">
      no data yet
    </div>
  )
}
