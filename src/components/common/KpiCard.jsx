import { cn } from '../../lib/cn.js'

export function KpiCard({ label, value, sub, pill, pillTone = 'neutral', accent, className }) {
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-base-300 bg-base-100 p-4',
        accent && 'border-primary/25',
        className,
      )}
    >
      {accent && (
        <span className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-primary/15 blur-2xl" />
      )}
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        {label}
      </div>
      <div
        className={cn(
          'mt-1 text-4xl font-semibold tracking-tight tabular-nums',
          accent && 'text-primary',
        )}
      >
        {value}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {sub && (
          <span className="font-mono text-[11px] text-base-content/55">
            {sub}
          </span>
        )}
        {pill && (
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest',
              pillTone === 'healthy' &&
                'border-success/40 bg-success/10 text-success',
              pillTone === 'critical' &&
                'border-error/40 bg-error/10 text-error',
              pillTone === 'neutral' &&
                'border-base-300 bg-base-200 text-base-content/70',
              pillTone === 'positive' &&
                'border-primary/40 bg-primary/10 text-primary',
            )}
          >
            {pill}
          </span>
        )}
      </div>
    </div>
  )
}
