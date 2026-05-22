export const alerts = [
  {
    id: 'IR-2041',
    severity: 'crit',
    title: 'GPU memory OOM · sf-h100-07',
    sub: 'llama-ft-42 · devices 3,5 · auto-restarted',
    workloadId: 'llama-ft-42',
    age: '4m',
  },
  {
    id: 'IR-2033',
    severity: 'latency',
    title: 'gc-bm-03 network p99 142→480ms',
    sub: 'vllm-prod tail impacted',
    workloadId: 'vllm-prod',
    age: '1h',
  },
  {
    id: 'IR-2030',
    severity: 'info',
    title: 'Checkpoint storage 82% full',
    sub: 'cluster-01',
    workloadId: null,
    age: '3h',
  },
  {
    id: 'IR-2028',
    severity: 'info',
    title: '2 GPUs idle for 12h · dev-sandbox',
    sub: 'project: dev-sandbox',
    workloadId: 'dev-sandbox',
    age: '4h',
  },
]

export const onCall = '@alex.k'
