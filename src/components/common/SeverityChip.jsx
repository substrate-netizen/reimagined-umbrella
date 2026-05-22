import { cn } from '../../lib/cn.js'

const STYLES = {
  crit: 'bg-error text-error-content border-error',
  latency: 'border-secondary/50 bg-secondary/10 text-secondary',
  warn: 'border-warning/50 bg-warning/10 text-warning',
  info: 'border-base-300 bg-base-100 text-base-content/60',
  healthy: 'border-success/50 bg-success/10 text-success',
  draft: 'border-dashed border-primary/40 text-primary bg-primary/8',
}

const LABELS = {
  crit: 'CRIT',
  latency: 'LATENCY',
  warn: 'WARN',
  info: 'INFO',
  healthy: 'HEALTHY',
  draft: 'DRAFT',
}

export function SeverityChip({ severity, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest',
        STYLES[severity] ?? STYLES.info,
        className,
      )}
    >
      {children ?? LABELS[severity] ?? severity}
    </span>
  )
}
