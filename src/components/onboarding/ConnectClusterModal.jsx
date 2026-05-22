import { useState } from 'react'
import { ArrowRight, Check, Copy, ExternalLink, Server, X } from 'lucide-react'
import { useUiStore } from '../../lib/store.js'
import { org } from '../../mocks/org.js'
import { cn } from '../../lib/cn.js'

export function ConnectClusterModal() {
  const isOpen = useUiStore((s) => s.connectModalOpen)
  const close = useUiStore((s) => s.closeConnectModal)
  const setHasClusters = useUiStore((s) => s.setHasClusters)
  const [copied, setCopied] = useState(false)
  const [view, setView] = useState('options')

  if (!isOpen) return null

  const copy = () => {
    navigator.clipboard?.writeText(org.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  const accept = () => {
    setHasClusters(true)
    close()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-base-content/30 px-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
              Get started
            </div>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              Connect your first cluster
            </h2>
          </div>
          <button
            onClick={close}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-base-300 text-base-content/60 hover:border-base-content/40 hover:text-base-content"
          >
            <X size={14} />
          </button>
        </div>

        <div className="mt-4 rounded-lg border border-base-300 bg-base-200/40 p-3">
          <div className="flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/55">
              Org ID
            </div>
            <span className="text-xs text-base-content/55">
              You’ll need this for both options
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 truncate rounded-md border border-base-300 bg-base-100 px-3 py-2 font-code text-sm">
              {org.id}
            </code>
            <button
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-md border border-base-300 bg-base-100 px-3 py-2 font-mono text-xs hover:border-base-content/40"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {view === 'options' && (
          <div className="mt-4 flex flex-col gap-3">
            <Option
              icon={<Server size={16} />}
              title="Setup Cluster"
              sub="Provision a new managed cluster. We’ll handle Kubernetes, agents, and routing."
              badge="Recommended"
              highlight
              onClick={accept}
            />
            <Option
              icon={<ExternalLink size={16} />}
              title="Connect New Instance"
              sub="Attach an existing GPU, VM, or bare-metal host. Run our agent with your Org ID."
              onClick={() => setView('curl')}
            />
          </div>
        )}

        {view === 'curl' && <CurlPanel orgId={org.id} onBack={() => setView('options')} onDone={accept} />}

        <div className="mt-5 flex items-center justify-between text-xs text-base-content/55">
          <a className="underline-offset-2 hover:underline">Need help? View setup docs</a>
          <button onClick={close} className="hover:underline">
            I’ll do this later →
          </button>
        </div>
      </div>
    </div>
  )
}

function Option({ icon, title, sub, badge, highlight, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-start gap-3 rounded-xl border bg-base-100 p-4 text-left transition',
        highlight
          ? 'border-primary/40 ring-2 ring-primary/15 hover:border-primary/60 hover:ring-primary/25'
          : 'border-base-300 hover:border-primary/40',
      )}
    >
      <span
        className={cn(
          'mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-md border',
          highlight
            ? 'border-primary/30 bg-primary/10 text-primary'
            : 'border-base-300 bg-base-200 text-base-content/70',
        )}
      >
        {icon}
      </span>
      <span className="flex-1">
        <span className="block font-medium">{title}</span>
        <span className="mt-0.5 block text-sm text-base-content/60">{sub}</span>
      </span>
      <span className="ml-2 flex shrink-0 items-center gap-2 font-mono text-[11px]">
        {badge && (
          <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-primary">
            {badge}
          </span>
        )}
        <ArrowRight size={14} className="text-base-content/60" />
      </span>
    </button>
  )
}

function CurlPanel({ orgId, onBack, onDone }) {
  const [copied, setCopied] = useState(false)
  const cmd = `curl -fsSL https://get.serenity.cloud | sh -s -- --org=${orgId}`
  const copy = () => {
    navigator.clipboard?.writeText(cmd)
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  return (
    <div className="mt-4 rounded-xl border border-base-300 bg-base-100 p-4">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/50">
        Run on each host
      </div>
      <pre className="mt-2 overflow-x-auto rounded-md border border-base-300 bg-base-200/40 p-3 font-code text-[12px] text-base-content/90">
{cmd}
      </pre>
      <p className="mt-2 text-xs text-base-content/55">
        Installs the Serenity agent, registers the host against your org, and starts
        reporting telemetry within 60 seconds.
      </p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="font-mono text-xs text-base-content/55 hover:text-base-content"
        >
          ← back
        </button>
        <div className="flex gap-2">
          <button
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-md border border-base-300 px-3 py-1.5 font-mono text-xs hover:border-base-content/40"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy command'}
          </button>
          <button
            onClick={onDone}
            className="rounded-md bg-primary px-3 py-1.5 font-mono text-xs text-primary-content hover:bg-primary/90"
          >
            I’ve run it
          </button>
        </div>
      </div>
    </div>
  )
}
