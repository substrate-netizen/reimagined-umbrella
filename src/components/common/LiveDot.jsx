import { cn } from '../../lib/cn.js'

export function LiveDot({ className }) {
  return (
    <span
      className={cn(
        'inline-block h-2 w-2 rounded-full bg-primary serenity-pulse',
        className,
      )}
    />
  )
}

export function LivePill({ label = 'LIVE', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/8 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-primary',
        className,
      )}
    >
      <LiveDot />
      {label}
    </span>
  )
}
