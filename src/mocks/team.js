export const roles = [
  { id: 'owner', label: 'Owner', desc: 'Full control · manage members · delete org' },
  { id: 'admin', label: 'Admin', desc: 'Manage providers, tokens, automations' },
  { id: 'editor', label: 'Editor', desc: 'Edit workloads + automations' },
  { id: 'viewer', label: 'Viewer', desc: 'Read-only dashboards' },
]

export const members = [
  {
    id: 'usr_alex_k',
    name: 'Alex Kowalski',
    email: 'alex.k@acme-ml.com',
    role: 'owner',
    initials: 'AK',
    lastActive: '2m ago',
  },
  {
    id: 'usr_priya_s',
    name: 'Priya Subramanian',
    email: 'priya@acme-ml.com',
    role: 'admin',
    initials: 'PS',
    lastActive: '14m ago',
  },
  {
    id: 'usr_jordan_l',
    name: 'Jordan Lee',
    email: 'jordan@acme-ml.com',
    role: 'editor',
    initials: 'JL',
    lastActive: '1h ago',
  },
  {
    id: 'usr_mei_t',
    name: 'Mei Tanaka',
    email: 'mei@acme-ml.com',
    role: 'editor',
    initials: 'MT',
    lastActive: '3h ago',
  },
  {
    id: 'usr_diego_r',
    name: 'Diego Ruiz',
    email: 'diego@acme-ml.com',
    role: 'viewer',
    initials: 'DR',
    lastActive: 'yesterday',
  },
  {
    id: 'usr_hana_b',
    name: 'Hana Bauer',
    email: 'hana@acme-ml.com',
    role: 'viewer',
    initials: 'HB',
    lastActive: '5d ago',
  },
]

export const pendingInvites = [
  { id: 'inv_001', email: 'sam@acme-ml.com', role: 'editor', sent: '2d ago' },
  { id: 'inv_002', email: 'ridhi@acme-ml.com', role: 'viewer', sent: '5h ago' },
]
