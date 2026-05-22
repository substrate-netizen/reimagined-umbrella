import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '../../lib/cn.js'

const STYLES = {
  solid: { strokeDasharray: undefined, strokeWidth: 2 },
  dashed: { strokeDasharray: '6 4', strokeWidth: 1.6 },
  dotted: { strokeDasharray: '2 4', strokeWidth: 1.6 },
}

export function LineMulti({ series, height = 240, className }) {
  // Recharts needs an array of x-shared points: { t, s0: v, s1: v, ... }
  const length = Math.min(...series.map((s) => s.data.length))
  const merged = []
  for (let i = 0; i < length; i++) {
    const row = { t: i }
    series.forEach((s, idx) => {
      row[`s${idx}`] = s.data[i].v
    })
    merged.push(row)
  }

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer>
        <LineChart data={merged} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
          <CartesianGrid
            strokeDasharray="2 4"
            stroke="currentColor"
            strokeOpacity={0.08}
            vertical={false}
          />
          <XAxis dataKey="t" hide />
          <YAxis hide domain={[0, 100]} />
          <Tooltip
            cursor={{ stroke: 'currentColor', strokeOpacity: 0.2 }}
            contentStyle={{
              background: 'var(--color-base-100)',
              border: '1px solid var(--color-base-300)',
              fontSize: 11,
              fontFamily: 'ui-monospace',
            }}
          />
          {series.map((s, idx) => {
            const palette = [
              'var(--color-primary)',
              'var(--color-secondary)',
              'var(--color-base-content)',
              'var(--color-primary)',
            ]
            return (
              <Line
                key={s.name}
                type="monotone"
                dataKey={`s${idx}`}
                name={s.name}
                stroke={palette[idx % palette.length]}
                strokeOpacity={idx === 3 ? 0.45 : 1}
                dot={false}
                strokeDasharray={STYLES[s.style ?? 'solid'].strokeDasharray}
                strokeWidth={STYLES[s.style ?? 'solid'].strokeWidth}
                isAnimationActive={false}
              />
            )
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
