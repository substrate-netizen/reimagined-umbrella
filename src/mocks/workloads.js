import { hashStr, prng, timeseries } from '../lib/seed.js'
import { profileFor } from '../lib/gpu-profiles.js'

// Fleet nodes — used by the hex grid + workload list.
export const nodes = [
  { id: 'h100-01', kind: 'H100', util: 82, status: 'healthy', cluster: 'cluster-01' },
  { id: 'h100-02', kind: 'H100', util: 91, status: 'hot', cluster: 'cluster-01' },
  { id: 'h100-03', kind: 'H100', util: 74, status: 'healthy', cluster: 'cluster-01' },
  { id: 'h100-04', kind: 'H100', util: 88, status: 'hot', cluster: 'cluster-01' },
  { id: 'h100-07', kind: 'H100', util: 0, status: 'critical', cluster: 'cluster-01' },
  { id: 'a100-01', kind: 'A100', util: 68, status: 'healthy', cluster: 'cluster-02' },
  { id: 'a100-04', kind: 'A100', util: 44, status: 'healthy', cluster: 'cluster-02' },
  { id: 'h100-44', kind: 'H100', util: 44, status: 'healthy', cluster: 'cluster-03' },
  { id: 'h100-13', kind: 'H100', util: 72, status: 'healthy', cluster: 'cluster-03' },
  { id: 'a100-12', kind: 'A100', util: 12, status: 'idle', cluster: 'cluster-03' },
  { id: 'bm-01', kind: 'Bare metal', util: 60, status: 'healthy', cluster: 'cluster-03' },
  { id: 'gc-bm-03', kind: 'Bare metal', util: 78, status: 'healthy', cluster: 'cluster-03' },
]

export const workloads = [
  {
    id: 'llama-ft-42',
    name: 'llama-ft-42',
    kind: 'training',
    devices: '8× H100',
    cluster: 'cluster-01',
    provider: 'Provider A',
    status: 'critical',
    runtime: '4h 32m',
    util: 94,
    alert: 'OOM @ 14:32',
  },
  {
    id: 'vllm-prod',
    name: 'vllm-prod',
    kind: 'inference',
    devices: '4× H100',
    cluster: 'cluster-02',
    provider: 'Provider A',
    status: 'warn',
    runtime: '11d 02h',
    util: 72,
    alert: 'p99 latency drift',
  },
  {
    id: 'embed-nightly',
    name: 'embed-nightly',
    kind: 'batch',
    devices: '2× A100',
    cluster: 'cluster-03',
    provider: 'Provider B',
    status: 'healthy',
    runtime: '47m',
    util: 61,
  },
  {
    id: 'r1-tune',
    name: 'r1-tune',
    kind: 'training',
    devices: '4× A100',
    cluster: 'cluster-02',
    provider: 'Provider A',
    status: 'healthy',
    runtime: '6h 14m',
    util: 54,
  },
  {
    id: 'dev-sandbox',
    name: 'dev-sandbox',
    kind: 'interactive',
    devices: '1× VM',
    cluster: 'cluster-01',
    provider: 'Provider B',
    status: 'idle',
    runtime: '4d 03h',
    util: 3,
    alert: 'idle 12h · reclaimable',
  },
  {
    id: 'speech-batch',
    name: 'speech-batch',
    kind: 'batch',
    devices: '2× A100',
    cluster: 'cluster-03',
    provider: 'Provider B',
    status: 'healthy',
    runtime: '2h 50m',
    util: 41,
  },
  {
    id: 'rag-index',
    name: 'rag-index',
    kind: 'batch',
    devices: '1× A100',
    cluster: 'cluster-02',
    provider: 'Self-hosted',
    status: 'healthy',
    runtime: '18m',
    util: 39,
  },
  {
    id: 'mixtral-eval',
    name: 'mixtral-eval',
    kind: 'eval',
    devices: '2× H100',
    cluster: 'cluster-01',
    provider: 'Provider A',
    status: 'healthy',
    runtime: '1h 06m',
    util: 67,
  },
]

// Build the full GPU metric set for a workload — utilisation, memory, thermal,
// power, fan, and clocks — plus static device info + active throttle flags.
function buildGpuMetrics(id, util, devices, opts = {}) {
  const p = profileFor(devices)
  const stress = util / 100
  const ts = (seed, base, amp, floor, ceil, extra = {}) =>
    timeseries(60, `${id}:${seed}`, { base, amplitude: amp, floor, ceil, ...extra })

  const memBase = Math.round(p.vram * (0.55 + stress * 0.35))
  const memSeries = opts.memOverride
    ? opts.memOverride
    : ts('mem', memBase, p.vram * 0.08, p.vram * 0.3, p.vram * 0.95)

  return {
    gpuUtil: {
      label: 'GPU utilization',
      unit: '%',
      sub: `avg across ${devices} · last 60 min`,
      peak: `${util}%`,
      series: ts('util', util, 10, Math.max(20, util - 25), Math.min(99, util + 8)),
    },
    memUtil: {
      label: 'Memory copy util',
      unit: '%',
      peak: `${Math.round(util * 0.7)}%`,
      series: ts('memutil', Math.round(util * 0.65), 12, 8, 85),
    },
    vram: {
      label: 'VRAM used',
      unit: `GB / ${p.vram}`,
      sub: opts.memSub ?? '',
      peak: opts.memPeak ?? `${Math.round(memBase * 1.02)} GB`,
      total: p.vram,
      series: memSeries,
      oomIndex: opts.oomIndex,
    },
    temperature: {
      label: 'Temperature',
      unit: '°C',
      peak: `${Math.round(58 + stress * 22)}°C`,
      series: ts('temp', Math.round(54 + stress * 20), 5, 38, 88),
    },
    powerDraw: {
      label: 'Power draw',
      unit: 'W',
      sub: `TDP ${p.tdp} W`,
      peak: `${Math.round(p.tdp * (0.6 + stress * 0.35))} W`,
      tdp: p.tdp,
      series: ts(
        'pwr',
        Math.round(p.tdp * (0.5 + stress * 0.4)),
        p.tdp * 0.08,
        p.tdp * 0.2,
        p.tdp * 0.98,
      ),
    },
    fanSpeed: {
      label: 'Fan speed',
      unit: '%',
      peak: `${Math.min(98, Math.round(45 + stress * 50))}%`,
      series: ts('fan', Math.round(38 + stress * 45), 6, 28, 96),
    },
    smClock: {
      label: 'SM clock',
      unit: 'MHz',
      peak: `${p.smClockBase} MHz`,
      series: ts('smclk', p.smClockBase * 0.85, p.smClockBase * 0.06, p.smClockBase * 0.6, p.smClockBase),
    },
    memClock: {
      label: 'Memory clock',
      unit: 'MHz',
      peak: `${p.memClockBase} MHz`,
      series: ts(
        'memclk',
        p.memClockBase * 0.9,
        p.memClockBase * 0.04,
        p.memClockBase * 0.55,
        p.memClockBase,
      ),
    },
    graphicsClock: {
      label: 'Graphics clock',
      unit: 'MHz',
      peak: `${p.graphicsClockBase} MHz`,
      series: ts(
        'gfxclk',
        p.graphicsClockBase * 0.88,
        p.graphicsClockBase * 0.05,
        p.graphicsClockBase * 0.6,
        p.graphicsClockBase,
      ),
    },
    videoClock: {
      label: 'Video clock',
      unit: 'MHz',
      peak: `${p.videoClockBase} MHz`,
      series: ts(
        'vidclk',
        p.videoClockBase * 0.82,
        p.videoClockBase * 0.04,
        p.videoClockBase * 0.5,
        p.videoClockBase,
      ),
    },
  }
}

// ECC + XID error counters. Values scale with stress: hot/long-running
// workloads accumulate more single-bit (corrected) errors. XID is a NVIDIA
// driver fault code — 79 means "GPU fell off the bus", 13 a graphics engine
// exception, 31 a memory fault.
function buildErrors(id, util, opts = {}) {
  const r = prng(hashStr(`${id}:errors`))
  const stress = util / 100
  const sbeVol = Math.floor(r() * (8 + stress * 12))
  const sbeAgg = 100 + Math.floor(r() * 900) + sbeVol
  const dbeCorrAgg = Math.floor(r() * 6)
  const xidPool = opts.xid ?? (stress > 0.9 ? [13, 31, 79] : stress > 0.7 ? [13, 43] : null)
  const lastXid = xidPool ? xidPool[Math.floor(r() * xidPool.length)] : null
  return {
    sbe:          { volatile: sbeVol,        aggregate: sbeAgg },
    dbeCorrected: { volatile: 0,             aggregate: dbeCorrAgg },
    dbeUncorrected: { volatile: 0,           aggregate: 0 },
    xid: {
      last: lastXid,
      lastAt: lastXid ? opts.xidAt ?? '14:32:08' : null,
      countDay: lastXid ? Math.max(1, Math.floor(r() * 3)) : 0,
    },
  }
}

// Per-process GPU usage table. Mirrors `nvidia-smi --query-compute-apps`:
// pid, process name, user, memory used (GB), GPU util %.
function buildProcesses(id, util, devices, vram, opts = {}) {
  if (opts.processes) return opts.processes
  const r = prng(hashStr(`${id}:proc`))
  const isInference = /infer|vllm|triton|serve/.test(id)
  const main = isInference
    ? { name: 'triton_server', user: 'serving' }
    : { name: 'python train.py', user: 'training' }
  const mainMem = Math.round(vram * (0.55 + (util / 100) * 0.35) * 10) / 10
  const mainUtil = util
  const procs = [
    { pid: 18432 + Math.floor(r() * 1000), name: main.name, user: main.user, memory: mainMem, util: mainUtil },
    { pid: 18500 + Math.floor(r() * 800),  name: 'nccl-bootstrap', user: main.user, memory: 0.8, util: Math.max(1, Math.floor(util * 0.04)) },
    { pid: 19100 + Math.floor(r() * 500),  name: 'dcgm-exporter',  user: 'monitoring', memory: 0.2, util: 1 },
  ]
  if (devices && /4×|8×/.test(devices) && !isInference) {
    procs.splice(1, 0, {
      pid: 18444 + Math.floor(r() * 200),
      name: 'allreduce-worker',
      user: main.user,
      memory: 1.4,
      util: Math.max(1, Math.floor(util * 0.06)),
    })
  }
  return procs
}

const GPU_STATIC = {
  driver: '555.42.06',
  vbios: '96.00.74.00.11',
  cuda: '12.4',
  pstate: 'P0',
}

function throttleFor(util, devices) {
  const stress = util / 100
  const big = /H100|A100/i.test(devices)
  return [
    { name: 'Idle', active: util < 5 },
    { name: 'HW Thermal Slowdown', active: stress > 0.95 && big },
    { name: 'SW Power Cap', active: stress > 0.85 },
    { name: 'App Clocks Setting', active: false },
    { name: 'HW Power Brake', active: false },
    { name: 'SW Thermal Slowdown', active: false },
    { name: 'Sync Boost', active: false },
  ]
}

// Workload-level detail used by the WorkloadDetail page.
export const workloadDetail = {
  'llama-ft-42': {
    id: 'llama-ft-42',
    name: 'llama-ft-42',
    crumbs: ['Workloads', 'training', 'llama-ft-42'],
    devices: '8× H100',
    cluster: 'cluster-01',
    badge: 'OOM @ 14:32',
    static: GPU_STATIC,
    throttle: throttleFor(94, '8× H100'),
    errors: buildErrors('llama-ft-42', 94, { xid: [13, 31], xidAt: '14:32:08' }),
    processes: [
      { pid: 18432, name: 'python train.py', user: 'training', memory: 62.4, util: 94 },
      { pid: 18444, name: 'allreduce-worker', user: 'training', memory: 1.4, util: 5 },
      { pid: 18512, name: 'nccl-bootstrap',  user: 'training', memory: 0.8, util: 3 },
      { pid: 19120, name: 'dcgm-exporter',   user: 'monitoring', memory: 0.2, util: 1 },
    ],
    metrics: buildGpuMetrics('llama-ft-42', 94, '8× H100', {
      memSub: 'OOM at 14:32 · devices 3, 5',
      memPeak: '79.8 ↑ spike',
      oomIndex: 45,
      memOverride: [
        ...timeseries(45, 'llama-ft-42:mem', {
          base: 62,
          amplitude: 6,
          drift: 0.25,
          floor: 50,
          ceil: 79,
        }),
        ...Array.from({ length: 15 }, (_, i) => ({
          t: 45 + i,
          v: i === 0 ? 79.8 : 4 + Math.random() * 2,
        })),
      ],
    }),
    timeline: [
      { t: '14:02', kind: 'info', msg: 'Job started · 8× H100 acquired' },
      { t: '14:15', kind: 'info', msg: 'Checkpoint saved · step 1000' },
      { t: '14:28', kind: 'info', msg: 'Batch size bumped by tuner → 48' },
      { t: '14:32', kind: 'crit', msg: 'CUDA OOM on devices 3, 5' },
      { t: '14:32', kind: 'warn', msg: 'Workers killed · restart initiated' },
      { t: '14:34', kind: 'info', msg: 'Recovered from last checkpoint' },
    ],
    logs: [
      { t: '14:32:01', level: 'INFO', msg: 'rank=3 forward pass step=1043' },
      { t: '14:32:02', level: 'INFO', msg: 'rank=5 allreduce grad_norm=1.42' },
      { t: '14:32:03', level: 'WARN', msg: 'mem_alloc=76.4GB/80 approaching …' },
      { t: '14:32:04', level: 'ERROR', msg: 'rank=3 CUDA OOM tried 2.1B 0 free' },
      { t: '14:32:04', level: 'ERROR', msg: 'rank=5 CUDA OOM tried 2.1B 0 free' },
      { t: '14:32:05', level: 'WARN', msg: 'NCCL timeout ranks [3,5]' },
      { t: '14:32:06', level: 'INFO', msg: 'coordinator killing ranks · rest…' },
      { t: '14:34:12', level: 'INFO', msg: 'resumed ckpt step=1000 bs=32' },
    ],
  },
}

// Generic fallback detail for any workload that lacks a specific entry.
export function detailFor(id) {
  if (workloadDetail[id]) return workloadDetail[id]
  const w = workloads.find((x) => x.id === id) ?? {
    id,
    name: id,
    devices: '1× H100',
    cluster: 'cluster-01',
    status: 'healthy',
  }
  const util = w.util ?? 60
  const devices = w.devices ?? '1× H100'
  const profile = profileFor(devices)
  return {
    id: w.id,
    name: w.name,
    crumbs: ['Workloads', w.kind ?? 'workload', w.name],
    devices,
    cluster: w.cluster ?? 'cluster-01',
    badge: w.alert,
    static: GPU_STATIC,
    throttle: throttleFor(util, devices),
    errors: buildErrors(id, util),
    processes: buildProcesses(id, util, devices, profile.vram),
    metrics: buildGpuMetrics(id, util, devices),
    timeline: [
      { t: '13:02', kind: 'info', msg: 'Job started' },
      { t: '13:20', kind: 'info', msg: 'Checkpoint saved · step 500' },
    ],
    logs: [
      { t: '13:02:00', level: 'INFO', msg: 'startup complete' },
      { t: '13:20:00', level: 'INFO', msg: 'checkpoint step=500' },
    ],
  }
}
