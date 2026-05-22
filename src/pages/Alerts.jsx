import { useState } from 'react'
import { ChevronDown, Mail, Plus, Send, Trash2, X } from 'lucide-react'
import {
  DURATIONS,
  MAX_CONDITIONS,
  METRICS,
  OPS,
  SCOPES,
  SEVERITIES,
  alertRules as initialRules,
  channels as initialChannels,
} from '../mocks/alertRules.js'
import { cn } from '../lib/cn.js'

const SEVERITY_TONE = {
  info: 'border-base-300 bg-base-200 text-base-content/70',
  warn: 'border-warning/40 bg-warning/10 text-warning',
  crit: 'border-error/40 bg-error/10 text-error',
}

const SEVERITY_ACTIVE = {
  info: 'border-primary bg-primary text-primary-content',
  warn: 'border-warning bg-warning text-warning-content',
  crit: 'border-error bg-error text-error-content',
}

export function Alerts() {
  const [rules, setRules] = useState(initialRules)
  const [channels, setChannels] = useState(initialChannels)
  const [draft, setDraft] = useState(emptyDraft())

  const draftValid =
    draft.name.trim().length > 0 &&
    draft.channels.length > 0 &&
    draft.conditions.length > 0 &&
    draft.conditions.every((c) => c.value !== '' && c.value !== null)

  const saveRule = () => {
    if (!draftValid) return
    setRules((rs) => [
      {
        id: `rule-${Date.now()}`,
        name: draft.name.trim(),
        conditions: draft.conditions.map((c) => ({
          metric: c.metric,
          op: c.op,
          value: Number(c.value),
          unit: METRICS.find((m) => m.key === c.metric)?.unit ?? '',
          for: c.duration,
        })),
        operator: draft.operator,
        scope: draft.scope,
        channels: draft.channels,
        severity: draft.severity,
        enabled: true,
        fired: 'just created',
      },
      ...rs,
    ])
    setDraft(emptyDraft())
  }

  return (
    <div className="p-6">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Alerts</h1>
        <p className="mt-1 text-sm text-base-content/60">
          Notify a channel when a metric crosses a threshold. Sends to email and Telegram.
        </p>
      </header>

      <RuleBuilder
        draft={draft}
        setDraft={setDraft}
        onSave={saveRule}
        valid={draftValid}
      />

      <RulesList rules={rules} setRules={setRules} />

      <ChannelsPanel channels={channels} setChannels={setChannels} />
    </div>
  )
}

// ---------- Rule builder --------------------------------------------------

function RuleBuilder({ draft, setDraft, onSave, valid }) {
  const update = (patch) => setDraft((d) => ({ ...d, ...patch }))

  const setCondition = (idx, patch) =>
    update({
      conditions: draft.conditions.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    })

  const addCondition = () => {
    if (draft.conditions.length >= MAX_CONDITIONS) return
    update({
      conditions: [
        ...draft.conditions,
        {
          metric: METRICS[0].key,
          op: '>',
          value: METRICS[0].default,
          duration: '5m',
        },
      ],
    })
  }

  const removeCondition = (idx) => {
    if (draft.conditions.length <= 1) return
    update({ conditions: draft.conditions.filter((_, i) => i !== idx) })
  }

  return (
    <section className="mb-5 rounded-xl border border-base-300 bg-base-100">
      <header className="flex items-center justify-between border-b border-base-300 px-4 py-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          New rule
        </div>
        <span className="font-mono text-[10px] text-base-content/55">
          Notify me when a metric crosses a threshold
        </span>
      </header>

      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
        <Field label="Rule name">
          <input
            value={draft.name}
            onChange={(e) => update({ name: e.target.value })}
            placeholder="e.g. GPU temperature critical"
            className="w-full rounded-md border border-base-300 bg-base-100 px-3 py-2 text-sm focus:border-base-content focus:outline-none"
          />
        </Field>

        <Field label="Scope">
          <Select value={draft.scope} onChange={(v) => update({ scope: v })} options={SCOPES} />
        </Field>

        <Field label="Condition" className="lg:col-span-2">
          <div className="flex flex-col gap-2">
            {draft.conditions.map((c, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                {i > 0 && (
                  <OperatorJoiner
                    value={draft.operator}
                    onChange={(v) => update({ operator: v })}
                  />
                )}
                <ConditionRow
                  condition={c}
                  onChange={(patch) => setCondition(i, patch)}
                  onRemove={
                    draft.conditions.length > 1 ? () => removeCondition(i) : null
                  }
                />
              </div>
            ))}

            <div className="mt-1">
              <button
                onClick={addCondition}
                disabled={draft.conditions.length >= MAX_CONDITIONS}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-1 font-mono text-[11px] transition',
                  draft.conditions.length >= MAX_CONDITIONS
                    ? 'cursor-not-allowed border-base-300 text-base-content/35'
                    : 'border-base-content/30 text-base-content/65 hover:border-primary/50 hover:text-primary',
                )}
              >
                <Plus size={11} /> Add condition · {draft.conditions.length}/{MAX_CONDITIONS}
              </button>
            </div>
          </div>
        </Field>

        <Field label="Severity">
          <div className="flex items-center gap-1.5">
            {SEVERITIES.map((s) => (
              <button
                key={s}
                onClick={() => update({ severity: s })}
                className={cn(
                  'rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-widest transition',
                  draft.severity === s
                    ? SEVERITY_ACTIVE[s]
                    : 'border-base-300 text-base-content/60 hover:border-base-content/40 hover:text-base-content',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Notify via">
          <div className="flex flex-wrap items-center gap-2">
            <ChannelToggle
              active={draft.channels.includes('email')}
              onToggle={() => update({ channels: toggle(draft.channels, 'email') })}
              icon={<Mail size={12} />}
              label="Email"
            />
            <ChannelToggle
              active={draft.channels.includes('telegram')}
              onToggle={() => update({ channels: toggle(draft.channels, 'telegram') })}
              icon={<Send size={12} />}
              label="Telegram"
            />
          </div>
        </Field>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-base-300 bg-base-200/40 px-4 py-3">
        <span className="font-mono text-[11px] text-base-content/55">
          Recipients pulled from the channels you've configured below.
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDraft(emptyDraft())}
            className="rounded-md border border-base-300 bg-base-100 px-3 py-1.5 font-mono text-xs hover:border-base-content/40"
          >
            Reset
          </button>
          <button
            onClick={onSave}
            disabled={!valid}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs',
              valid
                ? 'bg-primary text-primary-content hover:bg-primary/90'
                : 'cursor-not-allowed bg-base-200 text-base-content/40',
            )}
          >
            <Plus size={12} /> Save rule
          </button>
        </div>
      </footer>
    </section>
  )
}

// ---------- Existing rules list ------------------------------------------

function RulesList({ rules, setRules }) {
  const toggleEnabled = (id) =>
    setRules((rs) => rs.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)))
  const remove = (id) => setRules((rs) => rs.filter((r) => r.id !== id))

  return (
    <section className="mb-5 rounded-xl border border-base-300 bg-base-100">
      <header className="flex items-center justify-between border-b border-base-300 px-4 py-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          My rules
        </div>
        <span className="font-mono text-[11px] text-base-content/55">
          {rules.filter((r) => r.enabled).length} of {rules.length} active
        </span>
      </header>

      {rules.length === 0 ? (
        <div className="px-4 py-10 text-center font-mono text-xs text-base-content/55">
          No rules yet. Create one above.
        </div>
      ) : (
        <ul className="divide-y divide-base-300">
          {rules.map((r) => (
            <li key={r.id} className={cn('flex items-start gap-3 p-4', !r.enabled && 'opacity-55')}>
              <button
                onClick={() => toggleEnabled(r.id)}
                className={cn(
                  'mt-0.5 inline-flex shrink-0 items-center rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest',
                  r.enabled
                    ? 'bg-primary text-primary-content'
                    : 'border border-dashed border-primary/40 text-primary bg-primary/5',
                )}
              >
                {r.enabled ? 'on' : 'off'}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-sm font-semibold">{r.name}</span>
                  <span className={cn('rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest', SEVERITY_TONE[r.severity])}>
                    {r.severity}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-code text-[11px] text-base-content/70">
                  {r.conditions.map((c, i) => (
                    <span key={i} className="inline-flex flex-wrap items-center gap-x-2">
                      {i > 0 && (
                        <span className="rounded border border-base-300 bg-base-200 px-1.5 py-px font-mono text-[9px] uppercase tracking-widest text-base-content/65">
                          {r.operator}
                        </span>
                      )}
                      <span className="text-base-content/85">
                        {metricLabel(c.metric)} {c.op} {c.value}{c.unit} for {c.for}
                      </span>
                    </span>
                  ))}
                  <span className="text-base-content/45">·</span>
                  <span>scope: {r.scope}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {r.channels.includes('email') && (
                    <ChannelChip icon={<Mail size={10} />} label="Email" />
                  )}
                  {r.channels.includes('telegram') && (
                    <ChannelChip icon={<Send size={10} />} label="Telegram" />
                  )}
                  <span className="ml-auto font-mono text-[10px] text-base-content/55">
                    {r.fired}
                  </span>
                </div>
              </div>

              <button
                onClick={() => remove(r.id)}
                aria-label="Delete rule"
                className="text-base-content/45 hover:text-error"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// ---------- Channels (recipients) ----------------------------------------

function ChannelsPanel({ channels, setChannels }) {
  return (
    <section className="rounded-xl border border-base-300 bg-base-100">
      <header className="flex items-center justify-between border-b border-base-300 px-4 py-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
          Channels
        </div>
        <span className="font-mono text-[11px] text-base-content/55">
          Where to send notifications
        </span>
      </header>

      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
        <ChannelGroup
          icon={<Mail size={14} />}
          title="Email"
          items={channels.email}
          render={(it) => (
            <>
              <span className="font-code text-sm">{it.address}</span>
              {!it.verified && (
                <span className="inline-flex items-center rounded-full border border-warning/40 bg-warning/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-widest text-warning">
                  unverified
                </span>
              )}
            </>
          )}
          onRemove={(id) =>
            setChannels((c) => ({ ...c, email: c.email.filter((x) => x.id !== id) }))
          }
          addPlaceholder="alerts@your-team.com"
          onAdd={(value) =>
            setChannels((c) => ({
              ...c,
              email: [...c.email, { id: `em-${Date.now()}`, address: value, verified: false }],
            }))
          }
          validate={(v) => /.+@.+\..+/.test(v)}
        />

        <ChannelGroup
          icon={<Send size={14} />}
          title="Telegram"
          items={channels.telegram}
          render={(it) => (
            <>
              <span className="font-code text-sm">{it.label}</span>
              <span className="font-code text-[10px] text-base-content/55">{it.chatId}</span>
            </>
          )}
          onRemove={(id) =>
            setChannels((c) => ({ ...c, telegram: c.telegram.filter((x) => x.id !== id) }))
          }
          addPlaceholder="@your-team-alerts"
          onAdd={(value) =>
            setChannels((c) => ({
              ...c,
              telegram: [
                ...c.telegram,
                {
                  id: `tg-${Date.now()}`,
                  label: value.startsWith('@') ? value : `@${value}`,
                  chatId: `-100${Math.floor(Math.random() * 1e10)}`,
                  verified: false,
                },
              ],
            }))
          }
          validate={(v) => v.trim().length > 1}
        />
      </div>
    </section>
  )
}

function ChannelGroup({ icon, title, items, render, onRemove, onAdd, addPlaceholder, validate }) {
  const [draft, setDraft] = useState('')
  const valid = draft.trim().length > 0 && validate(draft.trim())

  return (
    <div className="rounded-lg border border-base-300 bg-base-200/30 p-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-base-content/65">{icon}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/55">
          {title}
        </span>
        <span className="ml-auto font-mono text-[10px] text-base-content/45">
          {items.length} recipient{items.length === 1 ? '' : 's'}
        </span>
      </div>

      <ul className="mb-2 space-y-1.5">
        {items.length === 0 && (
          <li className="font-mono text-xs text-base-content/45">No recipients yet.</li>
        )}
        {items.map((it) => (
          <li
            key={it.id}
            className="flex items-center gap-2 rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5"
          >
            {render(it)}
            <button
              onClick={() => onRemove(it.id)}
              aria-label={`Remove ${title} recipient`}
              className="ml-auto text-base-content/45 hover:text-error"
            >
              <Trash2 size={12} />
            </button>
          </li>
        ))}
      </ul>

      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          onAdd(draft.trim())
          setDraft('')
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={addPlaceholder}
          className="flex-1 rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5 font-code text-xs focus:border-base-content focus:outline-none"
        />
        <button
          type="submit"
          disabled={!valid}
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-mono text-xs',
            valid
              ? 'bg-primary text-primary-content hover:bg-primary/90'
              : 'cursor-not-allowed bg-base-200 text-base-content/40',
          )}
        >
          <Plus size={10} /> Add
        </button>
      </form>
    </div>
  )
}

// ---------- Shared bits --------------------------------------------------

function ConditionRow({ condition, onChange, onRemove }) {
  const metric = METRICS.find((m) => m.key === condition.metric) ?? METRICS[0]
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border border-base-300 bg-base-200/30 px-2.5 py-1.5">
      <Select
        value={condition.metric}
        onChange={(v) => {
          const m = METRICS.find((x) => x.key === v)
          onChange({ metric: v, value: m?.default ?? condition.value })
        }}
        options={METRICS.map((m) => ({ value: m.key, label: m.label }))}
        minWidth="11rem"
      />
      <Select
        value={condition.op}
        onChange={(v) => onChange({ op: v })}
        options={OPS}
        minWidth="4.5rem"
      />
      <input
        type="number"
        value={condition.value}
        onChange={(e) => onChange({ value: e.target.value })}
        className="w-24 rounded-md border border-base-300 bg-base-100 px-3 py-1.5 font-code text-sm tabular-nums focus:border-base-content focus:outline-none"
      />
      {metric.unit && (
        <span className="font-mono text-xs text-base-content/55">{metric.unit}</span>
      )}
      <span className="font-mono text-[11px] text-base-content/55">sustained for</span>
      <Select
        value={condition.duration}
        onChange={(v) => onChange({ duration: v })}
        options={DURATIONS}
        minWidth="5rem"
      />
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label="Remove condition"
          className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded text-base-content/45 hover:bg-base-200 hover:text-error"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

function OperatorJoiner({ value, onChange }) {
  return (
    <div className="flex items-center gap-2 pl-2">
      <span className="h-px flex-1 bg-base-300" />
      <div className="inline-flex overflow-hidden rounded-full border border-base-300">
        {['and', 'or'].map((op) => (
          <button
            key={op}
            onClick={() => onChange(op)}
            className={cn(
              'px-3 py-0.5 font-mono text-[10px] uppercase tracking-widest transition',
              value === op
                ? 'bg-primary text-primary-content'
                : 'bg-base-100 text-base-content/55 hover:text-base-content',
            )}
          >
            {op}
          </button>
        ))}
      </div>
      <span className="h-px flex-1 bg-base-300" />
    </div>
  )
}

function Field({ label, children, className }) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        {label}
      </span>
      {children}
    </label>
  )
}

function Select({ value, onChange, options, minWidth }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  return (
    <div className="relative inline-flex items-center">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-md border border-base-300 bg-base-100 py-1.5 pl-3 pr-7 font-mono text-xs text-base-content/85 hover:border-base-content/40 focus:border-base-content focus:outline-none"
        style={minWidth ? { minWidth } : undefined}
      >
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={11} className="pointer-events-none absolute right-2 text-base-content/45" />
    </div>
  )
}

function ChannelToggle({ active, onToggle, icon, label }) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition',
        active
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-base-300 bg-base-100 text-base-content/65 hover:border-base-content/40',
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function ChannelChip({ icon, label }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-base-content/65">
      {icon}
      {label}
    </span>
  )
}

// ---------- Helpers ------------------------------------------------------

function metricLabel(key) {
  return METRICS.find((m) => m.key === key)?.label ?? key
}

function toggle(arr, item) {
  return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]
}

function emptyDraft() {
  return {
    name: '',
    scope: SCOPES[0],
    channels: ['email'],
    severity: 'warn',
    operator: 'and',
    conditions: [
      {
        metric: METRICS[0].key,
        op: '>',
        value: METRICS[0].default,
        duration: '5m',
      },
    ],
  }
}

