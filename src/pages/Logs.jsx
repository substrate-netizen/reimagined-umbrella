import { useMemo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { logs } from '../mocks/logs.js'
import { LivePill } from '../components/common/LiveDot.jsx'
import { cn } from '../lib/cn.js'

const LEVEL_TONES = {
  DEBUG: 'text-base-content/50',
  INFO: 'text-base-content/80',
  WARN: 'text-warning',
  ERROR: 'text-error',
  CRIT: 'text-error font-semibold',
}

const LEVEL_BADGE = {
  DEBUG: 'border-base-300 bg-base-200 text-base-content/60',
  INFO: 'border-base-300 bg-base-200 text-base-content/75',
  WARN: 'border-warning/40 bg-warning/10 text-warning',
  ERROR: 'border-error/40 bg-error/10 text-error',
  CRIT: 'border-error/60 bg-error/20 text-error',
}

const SEVERITY_FILTERS = ['all', 'crit', 'error', 'warn', 'info', 'debug']

export function Logs() {
  const [severity, setSeverity] = useState('all')
  const [source, setSource] = useState('All')
  const [query, setQuery] = useState('')
  const [live, setLive] = useState(true)

  const sources = useMemo(() => {
    const set = new Set(logs.map((l) => sourceGroup(l.source)))
    return ['All', ...Array.from(set).sort()]
  }, [])

  const filtered = useMemo(() => {
    const sevSet = severity === 'all' ? null : severityMatch(severity)
    const q = query.trim().toLowerCase()
    return logs.filter((l) => {
      if (sevSet && !sevSet.has(l.level)) return false
      if (source !== 'All' && sourceGroup(l.source) !== source) return false
      if (q && !`${l.message} ${l.source}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [severity, source, query])

  const counts = useMemo(() => {
    const c = { CRIT: 0, ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0 }
    for (const l of logs) c[l.level] += 1
    return c
  }, [])

  return (
    <div className="p-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Logs</h1>
          <p className="mt-1 text-sm text-base-content/55">
            Streaming · {logs.length.toLocaleString()} lines in last 6h
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Stat label="crit" count={counts.CRIT} tone="error" />
          <Stat label="error" count={counts.ERROR} tone="error" />
          <Stat label="warn" count={counts.WARN} tone="warn" />
          <Stat label="info" count={counts.INFO} />
          <button
            onClick={() => setLive((v) => !v)}
            className={cn(
              'ml-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition',
              live
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-base-300 bg-base-100 text-base-content/55 hover:border-base-content/40',
            )}
            aria-pressed={live}
          >
            <LivePill className={cn(!live && 'opacity-40')} />
            {live ? 'live' : 'paused'}
          </button>
        </div>
      </header>

      {/* Filter strip */}
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-base-300 bg-base-100 p-3">
        <div className="relative inline-flex items-center">
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className={cn(
              'appearance-none rounded-full border border-base-300 bg-base-100 py-1 pl-3 pr-7 font-mono text-xs text-base-content/80 transition',
              'hover:border-base-content/40 hover:text-base-content focus:border-base-content focus:outline-none',
            )}
          >
            {sources.map((s) => (
              <option key={s} value={s}>
                source: {s}
              </option>
            ))}
          </select>
          <ChevronDown
            size={12}
            className="pointer-events-none absolute right-2 text-base-content/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {SEVERITY_FILTERS.map((k) => (
            <button
              key={k}
              onClick={() => setSeverity(k)}
              className={cn(
                'rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest transition',
                severity === k
                  ? 'border-primary bg-primary text-primary-content'
                  : 'border-base-300 text-base-content/60 hover:border-primary/40 hover:text-primary',
              )}
            >
              {k}
            </button>
          ))}
        </div>

        <div className="relative ml-auto inline-flex items-center">
          <Search
            size={12}
            className="pointer-events-none absolute left-2 text-base-content/45"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search messages…"
            className="w-64 rounded-md border border-base-300 bg-base-100 py-1.5 pl-7 pr-3 font-code text-xs focus:border-base-content focus:outline-none"
          />
        </div>
        <span className="font-mono text-[11px] text-base-content/55">
          {filtered.length} of {logs.length}
        </span>
      </div>

      {/* Stream */}
      <div className="rounded-xl border border-base-300 bg-base-100">
        <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-base-content/55">
              <div className="font-mono text-xs uppercase tracking-widest">No matches</div>
              <p className="mt-2 font-mono text-xs text-base-content/45">
                Adjust the source, severity, or search.
              </p>
            </div>
          ) : (
            <ul>
              {filtered.map((l) => (
                <li
                  key={l.id}
                  className="flex items-start gap-3 border-b border-base-300 px-4 py-1.5 font-code text-[11px] leading-relaxed last:border-0 hover:bg-base-200"
                >
                  <span className="w-24 shrink-0 tabular-nums text-base-content/45">
                    {l.t}
                  </span>
                  <span
                    className={cn(
                      'inline-flex w-14 shrink-0 items-center justify-center rounded border px-1 py-0.5 font-mono text-[9px] uppercase tracking-widest',
                      LEVEL_BADGE[l.level],
                    )}
                  >
                    {l.level}
                  </span>
                  <span className="w-56 shrink-0 truncate text-base-content/60" title={l.source}>
                    {l.source}
                  </span>
                  <span className={cn('min-w-0 flex-1 break-all', LEVEL_TONES[l.level])}>
                    {l.message}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function Stat({ label, count, tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest',
        tone === 'error'
          ? 'border-error/40 bg-error/10 text-error'
          : tone === 'warn'
            ? 'border-warning/40 bg-warning/10 text-warning'
            : 'border-base-300 text-base-content/60',
      )}
    >
      <span className="tabular-nums normal-case">{count}</span>
      {label}
    </span>
  )
}

// Coarse-grain a source string like 'llama-ft-42[rank=3]' or
// 'kubelet[h100-r01-01]' into a filterable family ('llama-ft-42', 'kubelet').
function sourceGroup(source) {
  const m = String(source).match(/^[^[\s]+/)
  return m ? m[0] : source
}

function severityMatch(filter) {
  switch (filter) {
    case 'crit':
      return new Set(['CRIT'])
    case 'error':
      return new Set(['ERROR', 'CRIT'])
    case 'warn':
      return new Set(['WARN', 'ERROR', 'CRIT'])
    case 'info':
      return new Set(['INFO', 'WARN', 'ERROR', 'CRIT'])
    case 'debug':
    default:
      return new Set(['DEBUG', 'INFO', 'WARN', 'ERROR', 'CRIT'])
  }
}
