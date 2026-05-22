import { Construction } from 'lucide-react'

export function ComingSoon({ section }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 py-16">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-semibold tracking-tight">{section}</h1>
        <p className="mt-3 text-base-content/60">
          Not implemented yet. This surface lives in the design but isn’t part
          of the first build.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-primary">
          <Construction size={12} /> coming soon
        </div>
      </div>
    </div>
  )
}
