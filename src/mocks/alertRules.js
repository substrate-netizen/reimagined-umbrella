// Alert-rule presets and notification destinations powering the redesigned
// /alerts page. Rules describe *when* to notify (metric + operator + value
// sustained for a duration, scoped to a workload). Channels describe *where*
// the notification goes (email addresses + Telegram chats).

export const METRICS = [
  { key: 'gpu_util',    label: 'GPU utilization',     unit: '%',  default: 95 },
  { key: 'mem_util',    label: 'Memory utilization',  unit: '%',  default: 90 },
  { key: 'vram',        label: 'VRAM used',           unit: 'GB', default: 72 },
  { key: 'temperature', label: 'Temperature',         unit: '°C', default: 85 },
  { key: 'power',       label: 'Power draw',          unit: 'W',  default: 650 },
  { key: 'fan_speed',   label: 'Fan speed',           unit: '%',  default: 95 },
  { key: 'idle',        label: 'GPU idle',            unit: '%',  default: 5  },
  { key: 'oom',         label: 'OOM event',           unit: '',   default: 1  },
  { key: 'nccl_timeout',label: 'NCCL timeout',        unit: '',   default: 1  },
]

export const OPS = ['>', '>=', '<', '<=', '==']
export const DURATIONS = ['1m', '5m', '15m', '30m', '1h', '6h']
export const SEVERITIES = ['info', 'warn', 'crit']
export const SCOPES = [
  'All workloads',
  'llama-ft-42',
  'vllm-prod',
  'embed-nightly',
  'r1-tune',
  'dev-sandbox',
  'speech-batch',
]

export const MAX_CONDITIONS = 3
export const OPERATORS = ['and', 'or']

export const alertRules = [
  {
    id: 'rule-001',
    name: 'GPU thermal runaway',
    conditions: [
      { metric: 'temperature', op: '>', value: 85, unit: '°C', for: '5m' },
      { metric: 'fan_speed',   op: '>', value: 90, unit: '%',  for: '5m' },
    ],
    operator: 'and',
    scope: 'All workloads',
    channels: ['email', 'telegram'],
    severity: 'crit',
    enabled: true,
    fired: '12× last 7d',
  },
  {
    id: 'rule-002',
    name: 'Idle workload reclaim',
    conditions: [
      { metric: 'idle', op: '<', value: 5, unit: '%', for: '1h' },
    ],
    operator: 'and',
    scope: 'dev-sandbox',
    channels: ['email'],
    severity: 'info',
    enabled: true,
    fired: '3× last 7d',
  },
  {
    id: 'rule-003',
    name: 'Power or temperature spike',
    conditions: [
      { metric: 'power',       op: '>', value: 650, unit: 'W',  for: '15m' },
      { metric: 'temperature', op: '>', value: 82,  unit: '°C', for: '15m' },
    ],
    operator: 'or',
    scope: 'All workloads',
    channels: ['telegram'],
    severity: 'warn',
    enabled: true,
    fired: '5× last 7d',
  },
  {
    id: 'rule-004',
    name: 'OOM on llama-ft-42',
    conditions: [
      { metric: 'oom', op: '>=', value: 1, unit: '', for: '1m' },
    ],
    operator: 'and',
    scope: 'llama-ft-42',
    channels: ['email', 'telegram'],
    severity: 'crit',
    enabled: true,
    fired: '1× last 7d',
  },
  {
    id: 'rule-005',
    name: 'vllm-prod p95 latency drift',
    conditions: [
      { metric: 'mem_util', op: '>', value: 85, unit: '%', for: '30m' },
    ],
    operator: 'and',
    scope: 'vllm-prod',
    channels: ['email'],
    severity: 'warn',
    enabled: false,
    fired: '0 in 7d',
  },
]

export const channels = {
  email: [
    { id: 'em-1', address: 'sre-oncall@acme-ml.com', verified: true },
    { id: 'em-2', address: 'alex.k@acme-ml.com', verified: true },
    { id: 'em-3', address: 'platform-eng@acme-ml.com', verified: false },
  ],
  telegram: [
    { id: 'tg-1', label: '@serenity-alerts', chatId: '-1001234567890', verified: true },
    { id: 'tg-2', label: '@on-call-mobile', chatId: '-1009876543210', verified: true },
  ],
}
