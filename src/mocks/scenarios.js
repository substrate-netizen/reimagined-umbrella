import { hashStr, prng, timeseries } from '../lib/seed.js'
import { profileFor } from '../lib/gpu-profiles.js'
import { alerts as baseAlerts } from './alerts.js'
import { kpis as baseKpis } from './metrics.js'
import { nodes as baseNodes, workloads as baseWorkloads } from './workloads.js'

// ---------- Heavy fleet ----------------------------------------------------
// A busy production tenant: ~2.8k GPUs, hundreds of workloads, lots of
// signal in the hex grid.

const HEAVY_STATUSES = ['healthy', 'healthy', 'healthy', 'healthy', 'hot', 'hot', 'idle', 'critical']

function heavyNodes() {
  const rand = prng(0xc0ffee)
  const out = []
  const TOTAL = 500
  const SLOTS_PER_RACK = 12
  for (let i = 0; i < TOTAL; i++) {
    const rackIdx = Math.floor(i / SLOTS_PER_RACK) + 1
    const slot = String((i % SLOTS_PER_RACK) + 1).padStart(2, '0')
    const kind = i < 200 ? 'h100' : i < 360 ? 'a100' : 'bm'
    const id = `${kind}-r${String(rackIdx).padStart(2, '0')}-${slot}`
    const status = HEAVY_STATUSES[Math.floor(rand() * HEAVY_STATUSES.length)]
    let util
    if (status === 'healthy') util = 55 + Math.floor(rand() * 35)
    else if (status === 'hot') util = 88 + Math.floor(rand() * 11)
    else if (status === 'idle') util = Math.floor(rand() * 8)
    else util = Math.floor(rand() * 100)
    out.push({ id, kind, util, status, cluster: 'fleet-prod' })
  }
  return out
}

const HEAVY_KPIS = {
  gpusOnline: { value: 2847, of: 2900, degraded: 12, status: 'healthy' },
  workloads: { value: 1284, running: 84, queued: 22, delta: '+136 today' },
  openAlerts: { value: 12, critical: 4, warn: 8 },
}

const HEAVY_EXTRA_ALERTS = [
  {
    id: 'IR-2052',
    severity: 'crit',
    title: 'NCCL deadlock · cluster-04',
    sub: '4 ranks stalled · auto-restart in progress',
    workloadId: 'r1-tune',
    age: '2m',
  },
  {
    id: 'IR-2050',
    severity: 'crit',
    title: 'Power draw threshold · rack-04',
    sub: '46.2 kW / 45.0 kW · degrading 6 nodes',
    workloadId: null,
    age: '7m',
  },
  {
    id: 'IR-2048',
    severity: 'warn',
    title: '12 nodes idle in dev-sandbox for 4h',
    sub: 'reclaimable since 11:14',
    workloadId: 'dev-sandbox',
    age: '24m',
  },
  {
    id: 'IR-2044',
    severity: 'latency',
    title: 'vllm-prod p95 latency 220→640ms',
    sub: 'inference tail breached SLO',
    workloadId: 'vllm-prod',
    age: '48m',
  },
  {
    id: 'IR-2043',
    severity: 'info',
    title: 'Quota raised · 256 → 384 H100 on Provider A',
    sub: 'requested by alex.k',
    workloadId: null,
    age: '2h',
  },
  {
    id: 'IR-2042',
    severity: 'info',
    title: 'Audit log shipped to S3',
    sub: 'daily export · 14.2 GB',
    workloadId: null,
    age: '3h',
  },
]

function heavyWorkloads() {
  const extras = []
  const baseNames = ['phi', 'qwen', 'gemma', 'mistral', 'sdxl', 'whisper', 'codellama', 'tinyllama']
  for (let i = 0; i < 28; i++) {
    const name = `${baseNames[i % baseNames.length]}-${(i % 3) + 1}-${String(i).padStart(2, '0')}`
    extras.push({
      id: name,
      name,
      kind: i % 4 === 0 ? 'training' : i % 4 === 1 ? 'inference' : i % 4 === 2 ? 'batch' : 'eval',
      devices: i % 3 === 0 ? '8× H100' : i % 3 === 1 ? '4× A100' : '2× H100',
      cluster: i % 2 === 0 ? 'cluster-01' : 'cluster-03',
      provider: i % 2 === 0 ? 'Provider A' : 'Provider B',
      status: ['healthy', 'healthy', 'warn', 'healthy'][i % 4],
      runtime: `${1 + (i % 8)}h ${10 + i}m`,
      util: 40 + Math.floor(Math.random() * 55),
    })
  }
  return [...baseWorkloads, ...extras]
}

// ---------- Empty (first run, no clusters reporting) ----------------------

const EMPTY_KPIS = {
  gpusOnline: { value: '—', of: 0, degraded: 0, status: 'empty' },
  workloads: { value: '—', running: 0, queued: 0, delta: '' },
  openAlerts: { value: 0, critical: 0, warn: 0 },
}

// ---------- Single (just one GPU connected) -------------------------------
// Realistic "I just connected my first host" state — past empty, not yet
// production.

const SINGLE_KPIS = {
  gpusOnline: { value: 1, of: 1, degraded: 0, status: 'healthy' },
  workloads: { value: 1, running: 1, queued: 0, delta: '+1 today' },
  openAlerts: { value: 0, critical: 0, warn: 0 },
}

const SINGLE_NODES = [
  {
    id: 'h100-01',
    kind: 'H100',
    util: 64,
    status: 'healthy',
    cluster: 'cluster-dev',
  },
]

const SINGLE_WORKLOADS = [
  {
    id: 'hello-llm',
    name: 'hello-llm',
    kind: 'inference',
    devices: '1× H100',
    cluster: 'cluster-dev',
    provider: 'Provider A',
    status: 'healthy',
    runtime: '12m',
    util: 64,
  },
]

// ---------- Trend series (Grafana-style time-series panels) --------------

function fleetUtilSeries(name) {
  if (name === 'empty') return []
  if (name === 'single')
    return timeseries(60, 'single:flu', { base: 64, amplitude: 8, floor: 45, ceil: 88 })
  if (name === 'heavy')
    return timeseries(60, 'heavy:flu', { base: 78, amplitude: 10, floor: 58, ceil: 96 })
  return timeseries(60, 'normal:flu', { base: 62, amplitude: 14, floor: 35, ceil: 90 })
}

function memoryUtilSeries(name) {
  if (name === 'empty') return []
  if (name === 'single')
    return timeseries(60, 'single:mem', { base: 58, amplitude: 6, floor: 35, ceil: 82 })
  if (name === 'heavy')
    return timeseries(60, 'heavy:mem', { base: 72, amplitude: 8, floor: 52, ceil: 92 })
  return timeseries(60, 'normal:mem', { base: 64, amplitude: 10, floor: 38, ceil: 88 })
}

// Fleet-wide power draw (kW) over time. Tuned to land in the same ballpark
// as the per-node power summed by fleetAggregates() so the trend panel and
// the KPI tile read consistently.
function fleetPowerSeries(name) {
  if (name === 'empty') return []
  if (name === 'single')
    return timeseries(60, 'single:pwr', { base: 0.42, amplitude: 0.08, floor: 0.18, ceil: 0.7 })
  if (name === 'heavy')
    return timeseries(60, 'heavy:pwr', { base: 168, amplitude: 22, floor: 90, ceil: 230 })
  return timeseries(60, 'normal:pwr', { base: 4.2, amplitude: 0.7, floor: 2.4, ceil: 6.4 })
}

function workloadsKindSeries(name) {
  if (name === 'empty') return []
  if (name === 'single') {
    return Array.from({ length: 48 }, (_, i) => ({
      t: i,
      training: 0,
      inference: 1,
      batch: 0,
      eval: 0,
    }))
  }
  const mul = name === 'heavy' ? 6 : 1
  const tr = timeseries(48, `${name}:wk-tr`, { base: 8, amplitude: 5, floor: 2, ceil: 22 })
  const inf = timeseries(48, `${name}:wk-in`, { base: 12, amplitude: 4, floor: 6, ceil: 22 })
  const bat = timeseries(48, `${name}:wk-ba`, { base: 4, amplitude: 3, floor: 0, ceil: 12 })
  const ev = timeseries(48, `${name}:wk-ev`, { base: 2, amplitude: 2, floor: 0, ceil: 8 })
  return tr.map((p, i) => ({
    t: i,
    training: Math.round(p.v * mul),
    inference: Math.round(inf[i].v * mul),
    batch: Math.round(bat[i].v * mul),
    eval: Math.round(ev[i].v * mul),
  }))
}

function statusMix(nodes) {
  const counts = { up: 0, down: 0, unknown: 0 }
  for (const n of nodes) {
    if (n.status === 'critical' || n.status === 'down') counts.down += 1
    else if (n.status === 'idle' || n.status === 'unknown') counts.unknown += 1
    else counts.up += 1
  }
  return counts
}

function modelOf(kind) {
  const m = String(kind ?? '').match(/H100|A100|L40S/i)
  return m ? m[0].toUpperCase() : (kind ?? 'GPU')
}

// MIG (Multi-Instance GPU) profiles available on H100/A100. Each profile
// slices the physical card into N logical instances with M GiB each.
const MIG_PROFILES = [
  { profile: '1g.10gb', instances: 7 },
  { profile: '2g.20gb', instances: 3 },
  { profile: '3g.40gb', instances: 2 },
  { profile: '7g.80gb', instances: 1 },
]

// Enrich raw nodes with model / VRAM / temp / power derived from device
// profile + per-node seed. Adds MIG partitioning to a fraction of capable
// devices and tags each node with a role letter (P=pod, M=MIG, G=generic).
// Stable across reloads.
function enrichNodes(nodes, workloads) {
  return nodes.map((n) => {
    const p = profileFor(n.kind)
    const r = prng(hashStr(`${n.id}:enrich`))
    const stress = (n.util ?? 0) / 100
    const vramUsed = Math.round(p.vram * Math.max(0.12, Math.min(0.96, 0.35 + stress * 0.55 + (r() - 0.5) * 0.18)) * 10) / 10
    const temp = Math.round(38 + stress * 36 + (r() - 0.5) * 6)
    const power = Math.round(p.tdp * Math.max(0.1, Math.min(1, 0.35 + stress * 0.55 + (r() - 0.5) * 0.12)))
    // Best-effort node→workload mapping by cluster.
    const candidates = workloads.filter((w) => w.cluster === n.cluster)
    const wl = candidates.length ? candidates[Math.floor(r() * candidates.length)] : null

    // ~25% of H100/A100 nodes are MIG-partitioned; bare metal can't be.
    const migCapable = /H100|A100/i.test(n.kind ?? '')
    const migEnabled = migCapable && r() < 0.25
    const migProfile = migEnabled ? MIG_PROFILES[Math.floor(r() * MIG_PROFILES.length)] : null

    const role = migEnabled ? 'M' : wl ? 'P' : 'G'

    return {
      ...n,
      model: modelOf(n.kind),
      vramUsed,
      vramTotal: p.vram,
      temp,
      power,
      tdp: p.tdp,
      workload: wl?.name ?? null,
      mig: migEnabled
        ? { enabled: true, profile: migProfile.profile, instances: migProfile.instances }
        : { enabled: false },
      role,
    }
  })
}

// Fleet aggregates derived from enriched nodes — VRAM provisioned/used, power,
// MIG instance count.
function fleetAggregates(enriched) {
  if (enriched.length === 0) {
    return { vramTotal: 0, vramUsed: 0, powerNow: 0, tdpTotal: 0, migInstances: 0, migNodes: 0 }
  }
  let vramTotal = 0
  let vramUsed = 0
  let powerNow = 0
  let tdpTotal = 0
  let migInstances = 0
  let migNodes = 0
  for (const n of enriched) {
    vramTotal += n.vramTotal
    vramUsed += n.vramUsed
    powerNow += n.power
    tdpTotal += n.tdp
    if (n.mig?.enabled) {
      migInstances += n.mig.instances
      migNodes += 1
    }
  }
  return {
    vramTotal: Math.round(vramTotal),
    vramUsed: Math.round(vramUsed * 10) / 10,
    powerNow,
    tdpTotal,
    migInstances,
    migNodes,
  }
}

// Build the Top-5 device performance dataset for the Overview panel: pick the
// busiest devices and emit a short series for each of util / vramPct /
// temperature / sm-active so a single legend keys all four mini-charts.
function topDevicePerformance(devices, name) {
  if (devices.length === 0) return { metrics: [], legend: [] }
  const top = [...devices]
    .sort((a, b) => (b.util ?? 0) - (a.util ?? 0))
    .slice(0, 5)
  const buildSeries = (seed, baseFn, opts) =>
    top.map((d) => ({
      id: d.id,
      data: timeseries(40, `${name}:top5:${seed}:${d.id}`, {
        base: baseFn(d),
        ...opts,
      }),
    }))
  return {
    legend: top.map((d) => ({ id: d.id, model: d.model })),
    metrics: {
      util: buildSeries('util', (d) => d.util, { amplitude: 14, floor: 0, ceil: 100 }),
      vramPct: buildSeries(
        'vram',
        (d) => Math.round((d.vramUsed / Math.max(1, d.vramTotal)) * 100),
        { amplitude: 10, floor: 5, ceil: 99 },
      ),
      temp: buildSeries('temp', (d) => d.temp, { amplitude: 5, floor: 32, ceil: 92 }),
      smActive: buildSeries(
        'sm',
        (d) => Math.max(0, Math.min(100, (d.util ?? 0) - 6)),
        { amplitude: 18, floor: 0, ceil: 100 },
      ),
    },
  }
}

// ---------- Selector -------------------------------------------------------

function withTrends(name, scenario) {
  const devices = enrichNodes(scenario.nodes, scenario.workloads)
  return {
    ...scenario,
    devices,
    fleet: fleetAggregates(devices),
    fleetUtilSeries: fleetUtilSeries(name),
    memoryUtilSeries: memoryUtilSeries(name),
    fleetPowerSeries: fleetPowerSeries(name),
    workloadsKindSeries: workloadsKindSeries(name),
    statusMix: statusMix(scenario.nodes),
    top5: topDevicePerformance(devices, name),
  }
}

export function scenarioFor(name) {
  if (name === 'empty') {
    return withTrends('empty', {
      isEmpty: true,
      kpis: EMPTY_KPIS,
      nodes: [],
      alerts: [],
      workloads: [],
    })
  }
  if (name === 'single') {
    return withTrends('single', {
      isEmpty: false,
      kpis: SINGLE_KPIS,
      nodes: SINGLE_NODES,
      alerts: [],
      workloads: SINGLE_WORKLOADS,
    })
  }
  if (name === 'heavy') {
    return withTrends('heavy', {
      isEmpty: false,
      kpis: HEAVY_KPIS,
      nodes: heavyNodes(),
      alerts: [...HEAVY_EXTRA_ALERTS, ...baseAlerts],
      workloads: heavyWorkloads(),
    })
  }
  // 'normal' — the default mid-sized tenant.
  return withTrends('normal', {
    isEmpty: false,
    kpis: baseKpis,
    nodes: baseNodes,
    alerts: baseAlerts,
    workloads: baseWorkloads,
  })
}
