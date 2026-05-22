import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 py-16 text-center">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        404
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Page not found
      </h1>
      <Link
        to="/overview"
        className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-base-300 px-3 py-1.5 font-mono text-xs hover:border-base-content/40"
      >
        Back to overview
      </Link>
    </div>
  )
}
