import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts'
import { cn } from '../../lib/cn.js'

// Stacked area for workload composition over time.
// Layers are stroked + filled with descending opacity of the brand primary so
// the visualization stays on-palette without picking arbitrary colors.
const KINDS = [
  { key: 'training', opacity: 1 },
  { key: 'inference', opacity: 0.7 },
  { key: 'batch', opacity: 0.45 },
  { key: 'eval', opacity: 0.25 },
]

export function StackedKindArea({ data, height = 80, className }) {
  const isFill = height === 'fill'
  return (
    <div
      className={cn('w-full', isFill && 'h-full', className)}
      style={isFill ? undefined : { height }}
    >
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <Tooltip
            cursor={{ stroke: 'var(--color-primary)', strokeOpacity: 0.3 }}
            contentStyle={{
              background: 'var(--color-base-100)',
              border: '1px solid var(--color-base-300)',
              fontSize: 11,
              fontFamily: 'ui-monospace',
            }}
            labelFormatter={() => ''}
          />
          {KINDS.map((k) => (
            <Area
              key={k.key}
              type="monotone"
              stackId="1"
              dataKey={k.key}
              stroke="var(--color-primary)"
              strokeOpacity={k.opacity}
              strokeWidth={1}
              fill="var(--color-primary)"
              fillOpacity={k.opacity * 0.55}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export const WORKLOAD_KINDS = KINDS
