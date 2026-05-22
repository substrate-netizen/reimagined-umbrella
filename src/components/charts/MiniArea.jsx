import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts'
import { cn } from '../../lib/cn.js'

export function MiniArea({
  data,
  dataKey = 'v',
  height = 80,
  domain,
  formatter,
  className,
  gradientId,
}) {
  const gid = gradientId ?? `mini-area-${dataKey}`
  const isFill = height === 'fill'
  return (
    <div
      className={cn('w-full', isFill && 'h-full', className)}
      style={isFill ? undefined : { height }}
    >
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.32} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Tooltip
            cursor={{ stroke: 'var(--color-primary)', strokeOpacity: 0.3 }}
            contentStyle={{
              background: 'var(--color-base-100)',
              border: '1px solid var(--color-base-300)',
              fontSize: 11,
              fontFamily: 'ui-monospace',
            }}
            formatter={formatter ?? ((v) => [v, dataKey])}
            labelFormatter={() => ''}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke="var(--color-primary)"
            strokeWidth={1.6}
            fill={`url(#${gid})`}
            isAnimationActive={false}
            // Recharts uses this to clamp Y axis without rendering it.
            {...(domain ? { yAxisId: 0 } : {})}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
