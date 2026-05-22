import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Maximize2, Minus, Plus } from 'lucide-react'
import { cn } from '../../lib/cn.js'

// Hex tile layout in offset-coordinates. Each row is offset by half a hex width.
const ROW_HEIGHT = 70 // px between hex centers vertically
const COL_WIDTH = 80  // px between hex centers horizontally
const HEX_SIZE = 36   // hex circumradius

const MIN_SCALE = 0.5
const MAX_SCALE = 4
const DRAG_THRESHOLD = 4 // px before a mousedown is treated as a drag

function hexPath(cx, cy, r) {
  const pts = []
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  return `M${pts.map((p) => p.join(',')).join(' L')} Z`
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

// Three-state fleet status:
//   up      = healthy + hot   → green
//   down    = critical/down   → red
//   unknown = idle/no signal  → gray
const STATUS_CLASS = {
  healthy: 'fill-primary/18 stroke-primary/55',
  hot: 'fill-primary/32 stroke-primary/70',
  up: 'fill-primary/18 stroke-primary/55',
  critical: 'fill-error/85 stroke-error',
  down: 'fill-error/85 stroke-error',
  idle: 'fill-base-300/50 stroke-base-300',
  unknown: 'fill-base-300/50 stroke-base-300',
}

const TEXT_CLASS = {
  healthy: 'fill-base-content/85',
  hot: 'fill-base-content',
  up: 'fill-base-content/85',
  critical: 'fill-error-content',
  down: 'fill-error-content',
  idle: 'fill-base-content/45',
  unknown: 'fill-base-content/45',
}

// 5-stop emerald→amber heatmap for colorBy='util'.
const UTIL_FILL_STOPS = [
  { max: 20,  fill: 'rgba(34,197,94,0.10)', stroke: 'rgba(34,197,94,0.30)' },
  { max: 50,  fill: 'rgba(34,197,94,0.22)', stroke: 'rgba(34,197,94,0.55)' },
  { max: 75,  fill: 'rgba(34,197,94,0.38)', stroke: 'rgba(34,197,94,0.75)' },
  { max: 90,  fill: 'rgba(217,119,6,0.55)', stroke: 'rgba(217,119,6,0.85)' },
  { max: 101, fill: 'rgba(220,38,38,0.75)', stroke: 'rgba(220,38,38,0.95)' },
]
const utilStop = (u) => UTIL_FILL_STOPS.find((s) => u <= s.max) ?? UTIL_FILL_STOPS[UTIL_FILL_STOPS.length - 1]

export function FleetHexGrid({
  nodes,
  layout,
  cols,
  zoomable = true,
  groupBy = 'flat',
  colorBy = 'status',
}) {
  const navigate = useNavigate()
  const paneRef = useRef(null)
  const dragRef = useRef(null)
  const wasDraggedRef = useRef(false)
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  // Build the rendered groups list. Each group has a label and its own rows.
  const groups = groupNodes(nodes, groupBy, { layout, cols })

  // Outer SVG sizing — widest group sets width; sum of group heights + headers.
  const HEADER_H = groupBy === 'flat' ? 0 : 20
  const GROUP_GAP = 18
  const width = Math.max(...groups.map((g) => Math.max(...g.rows.map((r) => r.length)) * COL_WIDTH + 24))
  const height = groups.reduce(
    (sum, g, i) => sum + HEADER_H + g.rows.length * ROW_HEIGHT + 28 + (i > 0 ? GROUP_GAP : 0),
    0,
  )

  // --- Zoom + pan handlers -----------------------------------------------

  const reset = () => setTransform({ scale: 1, x: 0, y: 0 })

  const zoomAt = (factor, cx, cy) => {
    setTransform((t) => {
      const next = clamp(t.scale * factor, MIN_SCALE, MAX_SCALE)
      if (next === t.scale) return t
      const ratio = next / t.scale
      return {
        scale: next,
        x: cx - ratio * (cx - t.x),
        y: cy - ratio * (cy - t.y),
      }
    })
  }

  // Wheel listener must be non-passive to call preventDefault, so wire it
  // via addEventListener rather than React's onWheel.
  useEffect(() => {
    if (!zoomable) return undefined
    const el = paneRef.current
    if (!el) return undefined
    const handler = (e) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top
      // Trackpad pinch surfaces as ctrlKey+wheel; wheel scroll comes in larger deltas.
      const factor = Math.pow(0.998, e.deltaY)
      zoomAt(factor, cx, cy)
    }
    el.addEventListener('wheel', handler, { passive: false })
    return () => el.removeEventListener('wheel', handler)
  }, [zoomable])

  const onMouseDown = (e) => {
    if (!zoomable) return
    dragRef.current = { x: e.clientX, y: e.clientY, base: transform }
    wasDraggedRef.current = false
    setIsDragging(true)
  }

  const onMouseMove = (e) => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    if (!wasDraggedRef.current && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      wasDraggedRef.current = true
    }
    setTransform({
      ...dragRef.current.base,
      x: dragRef.current.base.x + dx,
      y: dragRef.current.base.y + dy,
    })
  }

  const endDrag = () => {
    if (!dragRef.current) return
    dragRef.current = null
    setIsDragging(false)
    // Defer clearing the drag flag so the click event that follows mouseup
    // sees the correct state and we can suppress navigation.
    setTimeout(() => {
      wasDraggedRef.current = false
    }, 0)
  }

  const handleTileClick = (id) => {
    if (wasDraggedRef.current) return
    navigate(`/workloads/${id}`)
  }

  // Pre-compute each group's vertical origin so we can render headers + tiles.
  const placedGroups = []
  let yCursor = 0
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i]
    const top = yCursor + (i > 0 ? GROUP_GAP : 0)
    placedGroups.push({ ...g, top })
    yCursor = top + HEADER_H + g.rows.length * ROW_HEIGHT + 28
  }

  const grid = (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="select-none"
      role="img"
      aria-label="Fleet health hex grid"
    >
      {placedGroups.map((g) => (
        <g key={g.label} transform={`translate(0, ${g.top})`}>
          {HEADER_H > 0 && (
            <text
              x={12}
              y={12}
              className="fill-base-content/55 font-mono text-[10px] uppercase tracking-widest"
            >
              {g.label} · {g.count}
            </text>
          )}
          {g.rows.map((row, ri) => {
            const offset = (ri % 2) * (COL_WIDTH / 2)
            return row.map((node, ci) => {
              const cx = ci * COL_WIDTH + offset + 40
              const cy = ri * ROW_HEIGHT + 40 + HEADER_H
              const status = node.status ?? 'healthy'
              const useUtil = colorBy === 'util'
              const stop = useUtil ? utilStop(node.util ?? 0) : null
              return (
                <g
                  key={node.id}
                  className="cursor-pointer transition hover:opacity-80"
                  onClick={() => handleTileClick(node.id)}
                >
                  <path
                    d={hexPath(cx, cy, HEX_SIZE)}
                    className={cn(!useUtil && STATUS_CLASS[status], 'transition')}
                    fill={useUtil ? stop.fill : undefined}
                    stroke={useUtil ? stop.stroke : undefined}
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={cy - 4}
                    textAnchor="middle"
                    className={cn(
                      'font-mono text-[9px]',
                      useUtil ? 'fill-base-content/85' : TEXT_CLASS[status],
                    )}
                  >
                    {node.id}
                  </text>
                  <text
                    x={cx}
                    y={cy + 10}
                    textAnchor="middle"
                    className={cn(
                      'font-mono text-[11px] font-semibold',
                      useUtil ? 'fill-base-content' : TEXT_CLASS[status],
                    )}
                  >
                    {node.util}%
                  </text>
                  {node.role && (
                    <text
                      x={cx + HEX_SIZE - 10}
                      y={cy - HEX_SIZE / 2 + 6}
                      textAnchor="middle"
                      className={cn(
                        'font-mono text-[8px] font-semibold',
                        useUtil ? 'fill-base-content/65' : TEXT_CLASS[status],
                      )}
                    >
                      {node.role}
                    </text>
                  )}
                </g>
              )
            })
          })}
        </g>
      ))}
    </svg>
  )

  if (!zoomable) {
    return <div className="h-full w-full overflow-hidden">{grid}</div>
  }

  return (
    <div
      ref={paneRef}
      className={cn(
        'relative h-full w-full overflow-hidden rounded-lg',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={endDrag}
      onMouseLeave={endDrag}
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transition: isDragging ? 'none' : 'transform 120ms ease-out',
        }}
      >
        {grid}
      </div>

      <ZoomControls
        scale={transform.scale}
        onZoomIn={() => {
          const r = paneRef.current?.getBoundingClientRect()
          zoomAt(1.25, (r?.width ?? 0) / 2, (r?.height ?? 0) / 2)
        }}
        onZoomOut={() => {
          const r = paneRef.current?.getBoundingClientRect()
          zoomAt(0.8, (r?.width ?? 0) / 2, (r?.height ?? 0) / 2)
        }}
        onReset={reset}
      />
    </div>
  )
}

function ZoomControls({ scale, onZoomIn, onZoomOut, onReset }) {
  // Stop drag interactions from starting on the controls themselves.
  const stop = (e) => e.stopPropagation()
  return (
    <div
      onMouseDown={stop}
      className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md border border-base-300 bg-base-100/95 px-1 py-0.5 shadow-sm backdrop-blur"
    >
      <button
        type="button"
        onClick={onZoomOut}
        aria-label="Zoom out"
        className="inline-flex h-6 w-6 items-center justify-center rounded text-base-content/70 hover:bg-base-200 hover:text-base-content"
      >
        <Minus size={12} />
      </button>
      <span className="min-w-[2.4rem] text-center font-mono text-[10px] text-base-content/60 tabular-nums">
        {Math.round(scale * 100)}%
      </span>
      <button
        type="button"
        onClick={onZoomIn}
        aria-label="Zoom in"
        className="inline-flex h-6 w-6 items-center justify-center rounded text-base-content/70 hover:bg-base-200 hover:text-base-content"
      >
        <Plus size={12} />
      </button>
      <span className="mx-1 h-4 w-px bg-base-300" />
      <button
        type="button"
        onClick={onReset}
        aria-label="Reset zoom"
        className="inline-flex h-6 w-6 items-center justify-center rounded text-base-content/70 hover:bg-base-200 hover:text-base-content"
      >
        <Maximize2 size={11} />
      </button>
    </div>
  )
}

// Split a flat node list into render groups keyed by status / cluster / role.
// Each group lays out into hex rows independently. `flat` returns one group
// with no header, preserving the legacy layout.
function groupNodes(nodes, groupBy, opts = {}) {
  if (groupBy === 'flat' || !groupBy) {
    return [{ label: 'all', count: nodes.length, rows: rowsFor(nodes, opts) }]
  }
  const keyFn =
    groupBy === 'status' ? (n) => statusBucket(n.status)
    : groupBy === 'cluster' ? (n) => n.cluster ?? 'unknown'
    : groupBy === 'role' ? (n) => roleLabel(n.role)
    : () => 'all'
  const order =
    groupBy === 'status' ? ['critical', 'hot', 'healthy', 'idle']
    : groupBy === 'role' ? ['MIG', 'Pod', 'Generic']
    : null

  const buckets = new Map()
  for (const n of nodes) {
    const k = keyFn(n)
    if (!buckets.has(k)) buckets.set(k, [])
    buckets.get(k).push(n)
  }

  let keys = Array.from(buckets.keys())
  if (order) {
    keys = keys.sort((a, b) => {
      const ai = order.indexOf(a)
      const bi = order.indexOf(b)
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi)
    })
  } else {
    keys.sort()
  }

  return keys.map((k) => ({
    label: k,
    count: buckets.get(k).length,
    rows: rowsFor(buckets.get(k), opts),
  }))
}

function rowsFor(nodes, opts) {
  if (nodes.length === 0) return [[]]
  if (nodes.length <= 11) {
    return [nodes.slice(0, 4), nodes.slice(4, 7), nodes.slice(7, 11)].filter(
      (r) => r.length > 0,
    )
  }
  const c = opts.cols ?? Math.max(6, Math.ceil(Math.sqrt(nodes.length * 1.4)))
  const rows = []
  for (let i = 0; i < nodes.length; i += c) {
    rows.push(nodes.slice(i, i + c))
  }
  return rows
}

function statusBucket(status) {
  if (status === 'critical' || status === 'down') return 'critical'
  if (status === 'idle' || status === 'unknown') return 'idle'
  if (status === 'hot') return 'hot'
  return 'healthy'
}

function roleLabel(role) {
  if (role === 'M') return 'MIG'
  if (role === 'P') return 'Pod'
  return 'Generic'
}

export function FleetLegend() {
  return (
    <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-base-content/60">
      <LegendDot label="up" cls="bg-primary/30 border border-primary/55" />
      <LegendDot label="down" cls="bg-error border border-error" />
      <LegendDot label="unknown" cls="bg-base-300/60 border border-base-300" />
    </div>
  )
}

function LegendDot({ label, cls }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('inline-block h-3 w-3 rounded-sm', cls)} />
      {label}
    </span>
  )
}
