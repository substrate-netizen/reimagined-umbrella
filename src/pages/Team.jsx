import { useState } from 'react'
import { Mail, Plus, ShieldCheck, X } from 'lucide-react'
import { members, pendingInvites, roles } from '../mocks/team.js'
import { cn } from '../lib/cn.js'

const ROLE_LABELS = Object.fromEntries(roles.map((r) => [r.id, r.label]))

export function Team() {
  const [team, setTeam] = useState(members)
  const [invites, setInvites] = useState(pendingInvites)
  const [draft, setDraft] = useState({ email: '', role: 'editor' })
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleInvite = (e) => {
    e.preventDefault()
    if (!draft.email) return
    setInvites((xs) => [
      { id: `inv_${Date.now()}`, email: draft.email, role: draft.role, sent: 'just now' },
      ...xs,
    ])
    setDraft({ email: '', role: 'editor' })
    setDrawerOpen(false)
  }

  const updateRole = (id, role) =>
    setTeam((xs) => xs.map((m) => (m.id === id ? { ...m, role } : m)))

  return (
    <div className="p-6">
      <header className="mb-5 flex items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">
          Members & roles
        </h1>
        <button
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-mono text-xs text-primary-content hover:bg-primary/90"
        >
          <Plus size={12} /> Invite member
        </button>
      </header>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_280px]">
        <div className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100">
            <div className="border-b border-base-300 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
              {team.length} members
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-base-300 font-mono text-[10px] uppercase tracking-widest text-base-content/45">
                  <th className="px-4 py-2 text-left">Person</th>
                  <th className="px-4 py-2 text-left">Role</th>
                  <th className="px-4 py-2 text-left">Last active</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {team.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-base-300 last:border-0 hover:bg-base-200"
                  >
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-3">
                        <Avatar initials={m.initials} />
                        <div className="min-w-0">
                          <div className="font-mono text-sm">{m.name}</div>
                          <div className="font-mono text-[11px] text-base-content/55">
                            {m.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <select
                        value={m.role}
                        onChange={(e) => updateRole(m.id, e.target.value)}
                        disabled={m.role === 'owner'}
                        className="rounded-md border border-base-300 bg-base-100 px-2 py-1 font-mono text-xs disabled:opacity-60"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 font-mono text-xs text-base-content/65">
                      {m.lastActive}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {m.role !== 'owner' && (
                        <button className="font-mono text-xs text-base-content/55 hover:text-error">
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {invites.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100">
              <div className="border-b border-base-300 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
                Pending invites
              </div>
              <ul className="divide-y divide-base-300">
                {invites.map((i) => (
                  <li key={i.id} className="flex items-center gap-3 px-4 py-2">
                    <Mail size={14} className="text-base-content/50" />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-sm">{i.email}</div>
                      <div className="font-mono text-[11px] text-base-content/55">
                        sent {i.sent}
                      </div>
                    </div>
                    <span className="rounded-full border border-base-300 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest">
                      {ROLE_LABELS[i.role]}
                    </span>
                    <button
                      onClick={() =>
                        setInvites((xs) => xs.filter((x) => x.id !== i.id))
                      }
                      className="text-base-content/50 hover:text-error"
                    >
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-base-300 bg-base-100 p-4">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
            <ShieldCheck size={12} /> Roles
          </div>
          <ul className="mt-3 flex flex-col gap-3">
            {roles.map((r) => (
              <li key={r.id}>
                <div className="font-mono text-sm">{r.label}</div>
                <div className="text-xs text-base-content/60">{r.desc}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-base-content/30 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleInvite}
            className="flex h-full w-full max-w-sm flex-col border-l border-base-300 bg-base-100 p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
                  Invite
                </div>
                <h2 className="mt-1 text-xl font-semibold tracking-tight">
                  Add a teammate
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-base-300 text-base-content/60 hover:border-base-content/40 hover:text-base-content"
              >
                <X size={14} />
              </button>
            </div>

            <label className="mt-5 block font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/55">
              Email
            </label>
            <input
              type="email"
              required
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              placeholder="teammate@acme-ml.com"
              className="mt-1 rounded-md border border-base-300 bg-base-100 px-3 py-2 font-mono text-sm focus:border-base-content focus:outline-none"
            />

            <label className="mt-4 block font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/55">
              Role
            </label>
            <div className="mt-1 flex flex-col gap-1">
              {roles
                .filter((r) => r.id !== 'owner')
                .map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, role: r.id })}
                    className={cn(
                      'flex items-start gap-3 rounded-md border bg-base-100 p-2.5 text-left transition',
                      draft.role === r.id
                        ? 'border-base-content ring-1 ring-base-content/10'
                        : 'border-base-300 hover:border-base-content/40',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-1 inline-block h-2 w-2 rounded-full',
                        draft.role === r.id
                          ? 'bg-base-content'
                          : 'bg-base-300',
                      )}
                    />
                    <span>
                      <span className="block font-mono text-sm">{r.label}</span>
                      <span className="block text-xs text-base-content/55">
                        {r.desc}
                      </span>
                    </span>
                  </button>
                ))}
            </div>

            <div className="mt-auto flex justify-end gap-2 pt-6">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-md border border-base-300 px-3 py-1.5 font-mono text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-primary px-3 py-1.5 font-mono text-xs text-primary-content hover:bg-primary/90"
              >
                Send invite
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function Avatar({ initials }) {
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-base-300 bg-base-200 font-mono text-[11px] uppercase">
      {initials}
    </span>
  )
}
