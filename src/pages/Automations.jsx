import { useState } from 'react'
import { Plus } from 'lucide-react'
import { SeverityChip } from '../components/common/SeverityChip.jsx'
import { LiveDot } from '../components/common/LiveDot.jsx'
import { automations, recentActions } from '../mocks/automations.js'
import { cn } from '../lib/cn.js'

export function Automations() {
  const [policies, setPolicies] = useState(automations)
  const [builderMode, setBuilderMode] = useState('visual')

  const togglePolicy = (id) =>
    setPolicies((ps) =>
      ps.map((p) =>
        p.id === id ? { ...p, state: p.state === 'on' ? 'off' : 'on' } : p,
      ),
    )

  return (
    <div className="p-6">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">
          Automations
        </h1>
        <p className="mt-1 text-sm text-base-content/55">
          Event-driven guardrails
        </p>
      </header>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-base-content/65">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-base-300 bg-base-100 px-2.5 py-1">
            <span className="rounded-sm bg-base-content px-1.5 text-base-100">WHEN</span>
            telemetry says X →
            <span className="rounded-sm border border-base-300 px-1.5">DO</span>
            stop / restart / resize / notify
          </span>
        </div>
        <span>← customer-owned rules</span>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="rounded-xl border border-base-300 bg-base-100 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-base-300 p-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
              Active policies
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-base-300 px-2 py-0.5 font-mono text-[10px]">
                {policies.filter((p) => p.state === 'on').length} running
              </span>
              <button className="inline-flex items-center gap-1.5 rounded-md border border-base-300 bg-base-100 px-2 py-1 font-mono text-[11px] hover:border-base-content/40">
                <Plus size={11} /> New rule
              </button>
            </div>
          </div>
          <ul className="divide-y divide-base-300">
            {policies.map((p) => (
              <li key={p.id} className="flex items-start gap-3 p-4">
                <button
                  onClick={() => togglePolicy(p.id)}
                  className={cn(
                    'mt-0.5 inline-flex shrink-0 items-center rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest',
                    p.state === 'on'
                      ? 'bg-primary text-primary-content'
                      : 'border border-dashed border-primary/40 text-primary bg-primary/5',
                  )}
                >
                  {p.state === 'on' ? 'ON' : 'DRAFT'}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-sm">{p.title}</div>
                  <div className="font-mono text-xs text-base-content/55">
                    {p.scope}
                  </div>
                  <div className="font-mono text-xs text-base-content/70">
                    {p.rule}
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-[11px] text-base-content/65">
                  {p.fired && <div>fired {p.fired}</div>}
                  {p.health && <div>{p.health}</div>}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-end border-t border-base-300 p-3 font-mono text-xs text-base-content/65">
            <a className="hover:text-base-content">audit log →</a>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-base-300 bg-base-100 p-4">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
                Rule builder
              </div>
              <div className="flex items-center gap-1">
                {['visual', 'YAML'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setBuilderMode(m)}
                    className={cn(
                      'rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest',
                      builderMode === m
                        ? 'bg-primary text-primary-content'
                        : 'text-base-content/60 hover:text-primary',
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {builderMode === 'visual' ? (
              <>
                <Block label="When">
                  <Pill>gpu_util ▾</Pill>
                  <Pill>is</Pill>
                  <Pill>{'<'} 5%</Pill>
                  <Pill>for</Pill>
                  <Pill>30 min ▾</Pill>
                </Block>
                <Block label="Scope">
                  <Pill>provider: Provider A ▾</Pill>
                  <Pill>tag: env=dev ▾</Pill>
                  <Pill dashed>+ filter</Pill>
                </Block>
                <Block label="Do">
                  <Pill solid>stop_instance</Pill>
                  <Pill>then</Pill>
                  <Pill>notify #infra</Pill>
                </Block>
              </>
            ) : (
              <pre className="mt-3 rounded-md border border-base-300 bg-base-200/40 p-3 font-code text-[11px] leading-relaxed">
{`when:
  metric: gpu_util
  op: '<'
  value: 5
  window: 30m
scope:
  provider: provider-a
  tags: { env: dev }
do:
  - stop_instance
  - notify: '#infra'`}
              </pre>
            )}

            <div className="mt-4 flex items-center justify-between">
              <button className="rounded-md border border-base-300 bg-base-100 px-2.5 py-1.5 font-mono text-xs hover:border-base-content/40">
                Dry-run 24h
              </button>
              <button className="rounded-md bg-primary px-2.5 py-1.5 font-mono text-xs text-primary-content hover:bg-primary/90">
                Enable
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-base-300 bg-base-100 p-4">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
                Recent actions
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-base-content/65">
                <LiveDot className="bg-success" /> live
              </span>
            </div>
            <ul className="mt-2 divide-y divide-base-300">
              {recentActions.map((a, i) => (
                <li key={i} className="flex items-center gap-3 py-2">
                  <span className="w-12 font-mono text-xs text-base-content/55">
                    {a.t}
                  </span>
                  <SeverityChip severity="info">
                    {a.kind}
                  </SeverityChip>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs">
                      {a.target}
                    </div>
                    {a.sub && (
                      <div className="truncate font-mono text-[10px] text-base-content/55">
                        {a.sub}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

function Block({ label, children }) {
  return (
    <div className="mt-3">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        {label}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">{children}</div>
    </div>
  )
}

function Pill({ children, solid, dashed }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 font-mono text-xs',
        solid && 'bg-primary text-primary-content',
        dashed && 'border border-dashed border-primary/40 text-primary/80',
        !solid && !dashed && 'border border-base-300 bg-base-100 text-base-content/80',
      )}
    >
      {children}
    </span>
  )
}
