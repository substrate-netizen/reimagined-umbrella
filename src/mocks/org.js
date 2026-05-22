export const org = {
  id: '8f3e2a1b-9c4d-4f7a-b2e8-1d6c0a5f9e3b',
  name: 'acme-ml',
  plan: 'Pro',
}

export const currentUser = {
  id: 'usr_alex_k',
  name: 'Alex Kowalski',
  email: 'alex.k@acme-ml.com',
  role: 'Owner',
  initials: 'AK',
}

export const providers = [
  { id: 'all', label: 'All providers' },
  { id: 'provider-a', label: 'Provider A' },
  { id: 'provider-b', label: 'Provider B' },
  { id: 'self-host', label: 'Self-hosted' },
]

export const projects = [
  { id: 'acme-ml', label: 'acme-ml' },
  { id: 'dev-sandbox', label: 'dev-sandbox' },
  { id: 'vllm-prod', label: 'vllm-prod' },
]

export const timeRanges = [
  { id: '1h', label: 'Last 1h' },
  { id: '6h', label: 'Last 6h' },
  { id: '24h', label: 'Last 24h' },
  { id: '7d', label: 'Last 7d' },
]
