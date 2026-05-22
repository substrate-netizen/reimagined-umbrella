import { timeseries } from '../lib/seed.js'

export const kpis = {
  gpusOnline: { value: 147, of: 152, degraded: 5, status: 'healthy' },
  workloads: { value: 312, running: 28, queued: 4, delta: '+12 today' },
  openAlerts: { value: 3, critical: 1, warn: 2 },
}

// Default metrics explorer multi-series chart — matches wireframe 11.
export const metricsExplorerDefault = {
  query: 'avg by (workload, provider) (gpu_utilization{project="acme-ml"})',
  series: [
    {
      name: 'llama-ft-42',
      latest: 94,
      style: 'solid',
      data: timeseries(80, 'mx:llama', { base: 75, amplitude: 28, floor: 30, ceil: 99 }),
    },
    {
      name: 'vllm-prod',
      latest: 72,
      style: 'dashed',
      data: timeseries(80, 'mx:vllm', { base: 60, amplitude: 22, floor: 25, ceil: 90 }),
    },
    {
      name: 'embed-nightly',
      latest: 61,
      style: 'dashed',
      data: timeseries(80, 'mx:embed', { base: 50, amplitude: 20, floor: 18, ceil: 82 }),
    },
    {
      name: 'r1-tune',
      latest: 54,
      style: 'dotted',
      data: timeseries(80, 'mx:r1', { base: 45, amplitude: 18, floor: 15, ceil: 75 }),
    },
  ],
}

export const smallCharts = [
  {
    id: 'nccl-p99',
    label: 'NCCL allreduce p99',
    data: timeseries(48, 'mx:small:nccl', { base: 40, amplitude: 18, floor: 20, ceil: 85 }),
  },
  {
    id: 'tokens-sec',
    label: 'tokens / sec · inference',
    data: timeseries(48, 'mx:small:tok', { base: 50, amplitude: 12, drift: 0.18, floor: 30, ceil: 90 }),
  },
]
