import { cn } from '../../lib/cn.js'

export function SSOButton({ provider, label, icon, variant = 'outline', onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-provider={provider}
      className={cn(
        'group flex w-full items-center justify-center gap-3 rounded-full px-5 py-3 font-medium transition',
        variant === 'primary' &&
          'bg-primary text-primary-content shadow-[0_8px_30px_-12px_rgba(34,197,94,0.55)] hover:bg-primary/90',
        variant === 'solid' &&
          'bg-base-content text-base-100 hover:bg-base-content/90',
        variant === 'outline' &&
          'border border-base-300 bg-base-100 text-base-content hover:border-primary/40 hover:text-primary',
      )}
    >
      <span
        className={cn(
          'inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-semibold',
          variant === 'primary' && 'bg-white/15 text-primary-content',
          variant === 'solid' && 'bg-base-100/15 text-base-100',
          variant === 'outline' && 'bg-base-200 text-base-content/80',
        )}
      >
        {icon}
      </span>
      Continue with {label}
    </button>
  )
}
