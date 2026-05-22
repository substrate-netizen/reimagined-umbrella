import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { cn } from '../../lib/cn.js'

export function StatusDonut({ data, height = 110, className, total, label }) {
  const computedTotal =
    total ?? data.reduce((s, d) => s + d.value, 0)

  return (
    <div className={cn('relative w-full', className)} style={{ height }}>
      <ResponsiveContainer>
        <PieChart>
          <Tooltip
            contentStyle={{
              background: 'var(--color-base-100)',
              border: '1px solid var(--color-base-300)',
              fontSize: 11,
              fontFamily: 'ui-monospace',
            }}
            formatter={(v, n) => [`${v}`, n]}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="92%"
            paddingAngle={1.5}
            stroke="var(--color-base-100)"
            strokeWidth={1.5}
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/50">
          {label ?? 'total'}
        </span>
        <span className="font-mono text-lg font-semibold tabular-nums">
          {computedTotal}
        </span>
      </div>
    </div>
  )
}
