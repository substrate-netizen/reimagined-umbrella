import { Moon, Sun } from 'lucide-react'
import { useUiStore } from '../../lib/store.js'
import { cn } from '../../lib/cn.js'

export function ThemeToggle({ className }) {
  const theme = useUiStore((s) => s.theme)
  const toggleTheme = useUiStore((s) => s.toggleTheme)
  const isDark = theme === 'serenity-dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-md border border-base-300 bg-base-100 text-base-content/70',
        'hover:border-base-content/40 hover:text-base-content transition',
        className,
      )}
    >
      {isDark ? <Sun size={14} /> : <Moon size={14} />}
    </button>
  )
}
