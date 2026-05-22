import { cn } from '../../lib/cn.js'

// Compact half-donut gauge. Filled arc length is `value / max` of the half
// circumference. Used by GPU KPI tiles to convey "is this dangerous"
// at a glance, like the Grafana reference dashboards.

const TONE_STROKE = {
  ok: 'var(--color-primary)',
  warn: 'var(--color-warning)',
  error: 'var(--color-error)',
}

export function Gauge({
  value = 0,
  max = 100,
  size = 96,
  thickness = 7,
  tone = 'ok',
  label,
  unit = '',
  className,
}) {
  const safeMax = max > 0 ? max : 1
  const pct = Math.max(0, Math.min(1, value / safeMax))
  const r = (size - thickness) / 2
  const cy = size / 2
  const circumference = Math.PI * r
  const dash = pct * circumference
  const stroke = TONE_STROKE[tone] ?? TONE_STROKE.ok
  const arcHeight = size / 2 + thickness

  return (
    <div
      className={cn('relative flex flex-col items-center', className)}
      style={{ width: size }}
    >
      <svg
        viewBox={`0 0 ${size} ${arcHeight}`}
        width={size}
        height={arcHeight}
        role="img"
        aria-label={label ?? `gauge ${Math.round(pct * 100)}%`}
      >
        <path
          d={`M ${thickness / 2} ${cy} A ${r} ${r} 0 0 1 ${size - thickness / 2} ${cy}`}
          fill="none"
          stroke="var(--color-base-300)"
          strokeWidth={thickness}
          strokeLinecap="round"
        />
        <path
          d={`M ${thickness / 2} ${cy} A ${r} ${r} 0 0 1 ${size - thickness / 2} ${cy}`}
          fill="none"
          stroke={stroke}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          style={{ transition: 'stroke-dasharray 200ms ease-out' }}
        />
      </svg>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-sm font-semibold tabular-nums leading-none"
        style={{ paddingBottom: thickness / 2 }}
      >
        {label ?? `${Math.round(value)}${unit}`}
      </div>
    </div>
  )
}
