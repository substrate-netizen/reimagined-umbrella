import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn.js'

export function Chip({ children, className, dropdown, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-base-300 bg-base-100 px-3 py-1 font-mono text-xs text-base-content/80 transition',
        'hover:border-base-content/40 hover:text-base-content',
        className,
      )}
    >
      {children}
      {dropdown && (
        <ChevronDown size={12} className="text-base-content/50" />
      )}
    </button>
  )
}
