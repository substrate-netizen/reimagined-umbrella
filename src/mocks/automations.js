export const automations = [
  {
    id: 'auto-idle-stop',
    state: 'on',
    title: 'Idle GPU → stop after 30m',
    scope: 'GPU pool · H100, A100',
    rule: 'when gpu_util < 5% for 30m · do stop_instance',
    fired: '12×',
  },
  {
    id: 'auto-night-reboot',
    state: 'on',
    title: 'Nightly reboot · Provider B · BM fleet',
    scope: 'Provider B · bare metal',
    rule: 'when cron daily 03:00 · do rolling_restart',
    health: '100% healthy',
  },
  {
    id: 'auto-oom-rescue',
    state: 'on',
    title: 'OOM loop → halve batch + retry',
    scope: 'workload: llama-ft-42',
    rule: 'when oom_count ≥ 3 in 10m · do batch_size *= 0.5',
    fired: '1× yesterday',
  },
  {
    id: 'auto-p99-scale',
    state: 'draft',
    title: 'Test · p99 > 500ms → scale +1',
    scope: 'vllm-prod · Provider B · BM',
    rule: 'when p99_latency > 500ms for 5m · do add_replica(max=6)',
    fired: 'dry-run · would fire 3×',
  },
]

export const recentActions = [
  { t: '14:48', kind: 'stopped', target: 'sf-h100-14', sub: 'idle 32m' },
  { t: '14:12', kind: 'restarted', target: 'gc-bm-03', sub: 'cron' },
  { t: '13:40', kind: 'scaled +1', target: 'vllm-prod (dry-run)', sub: '' },
  { t: '11:02', kind: 'halved batch', target: 'llama-ft-42 · OOM x3', sub: 'recovered' },
  { t: '09:17', kind: 'stopped', target: 'sf-a100-02', sub: 'idle 1h' },
]
