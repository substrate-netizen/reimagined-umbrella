import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '../../lib/cn.js'

const TONE_COLOR = {
  warning: 'var(--color-warning)',
  error: 'var(--color-error)',
  info: 'var(--color-base-content)',
}

export function LineMetric({
  data,
  color,
  height = 140,
  oomIndex,
  thresholds,
  className,
}) {
  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 6, right: 6, bottom: 6, left: 0 }}>
          <defs>
            <linearGradient id="serenity-line-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="2 4"
            stroke="currentColor"
            strokeOpacity={0.08}
            vertical={false}
          />
          <XAxis dataKey="t" hide />
          <YAxis hide />
          <Tooltip
            cursor={{ stroke: 'var(--color-primary)', strokeOpacity: 0.35 }}
            contentStyle={{
              background: 'var(--color-base-100)',
              border: '1px solid var(--color-base-300)',
              fontSize: 11,
              fontFamily: 'ui-monospace',
            }}
            labelStyle={{ color: 'var(--color-base-content)' }}
          />
          {oomIndex != null && (
            <ReferenceLine
              x={oomIndex}
              stroke="var(--color-error)"
              strokeDasharray="3 3"
              strokeOpacity={0.85}
              label={{
                value: 'OOM',
                position: 'top',
                fill: 'var(--color-error)',
                fontSize: 10,
                fontFamily: 'ui-monospace',
              }}
            />
          )}
          {thresholds?.map((t, i) => {
            const stroke = TONE_COLOR[t.tone ?? 'warning'] ?? TONE_COLOR.warning
            return (
              <ReferenceLine
                key={i}
                y={t.y}
                stroke={stroke}
                strokeDasharray="4 4"
                strokeOpacity={0.55}
                label={
                  t.label
                    ? {
                        value: t.label,
                        position: 'insideTopRight',
                        fill: stroke,
                        fontSize: 9,
                        fontFamily: 'ui-monospace',
                      }
                    : undefined
                }
              />
            )
          })}
          <Line
            type="monotone"
            dataKey="v"
            stroke={color ?? 'var(--color-primary)'}
            strokeWidth={1.8}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
