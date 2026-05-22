import { useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useUiStore } from '../../lib/store.js'

const STEPS = [
  {
    selector: '[data-tour="kpis"]',
    label: '1 / 3 · KPIs',
    text: 'Fleet online, workloads, open alerts. Live across providers.',
  },
  {
    selector: '[data-tour="sidebar"]',
    label: '2 / 3 · Nav',
    text: 'Workloads → Metrics → Logs is one drill-down path. Alerts and automations live alongside.',
  },
  {
    selector: '[data-tour="hexgrid"]',
    label: '3 / 3 · Fleet',
    text: 'Hex grid is per-node utilization. Click any tile to drill in.',
  },
]

export function WelcomeTour() {
  const dismissed = useUiStore((s) => s.tourDismissed)
  const connectOpen = useUiStore((s) => s.connectModalOpen)
  const dismissTour = useUiStore((s) => s.dismissTour)
  const location = useLocation()
  const [step, setStep] = useState(0)
  const [rect, setRect] = useState(null)

  const onOverview = location.pathname === '/overview'
  const visible = !dismissed && !connectOpen && onOverview

  // Resolve target rect on each step + on resize/scroll.
  useLayoutEffect(() => {
    if (!visible) return undefined
    const find = () => {
      const sel = STEPS[step].selector
      const el = document.querySelector(sel)
      if (!el) return setRect(null)
      const r = el.getBoundingClientRect()
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
    }
    find()
    const onResize = () => find()
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onResize, true)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onResize, true)
    }
  }, [visible, step])

  if (!visible) return null

  const next = () => {
    if (step >= STEPS.length - 1) dismissTour()
    else setStep((s) => s + 1)
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {rect && (
        <div
          className="pointer-events-none absolute rounded-lg ring-2 ring-primary shadow-[0_0_0_8px_rgba(34,197,94,0.18)] transition-all"
          style={{
            top: rect.top - 4,
            left: rect.left - 4,
            width: rect.width + 8,
            height: rect.height + 8,
          }}
        />
      )}

      <div
        className="pointer-events-auto absolute w-80 max-w-[90vw] rounded-xl border border-base-300 bg-base-100 p-4 shadow-xl"
        style={positionFor(rect)}
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/45">
          {STEPS[step].label}
        </div>
        <p className="mt-1 font-mono text-sm">{STEPS[step].text}</p>
        <div className="mt-3 flex items-center justify-between">
          <button
            onClick={dismissTour}
            className="font-mono text-xs text-base-content/60 hover:text-base-content"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-base-content/55">
              {STEPS.length - step - 1} of {STEPS.length} left
            </span>
            <button
              onClick={next}
              className="rounded-md bg-primary px-3 py-1.5 font-mono text-xs text-primary-content hover:bg-primary/90"
            >
              {step >= STEPS.length - 1 ? 'Done →' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function positionFor(rect) {
  // Default — bottom-right of the screen if no anchor.
  if (!rect) return { right: 24, bottom: 24 }
  const margin = 12
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 720
  // Prefer below-right of the anchor; clamp into viewport.
  let top = rect.top + rect.height + margin
  let left = rect.left
  if (top + 220 > viewportH) top = Math.max(margin, rect.top - 220)
  if (left + 320 > viewportW) left = Math.max(margin, viewportW - 320 - margin)
  return { top, left }
}
