import { useUiStore } from '../../lib/store.js'
import { cn } from '../../lib/cn.js'

// Wide wordmark — uses the theme-appropriate horizontal logo.
//   serenity-dark theme → "logo-light.png" (light text on dark surface)
//   serenity-light theme → "logo-dark.png" (dark text on light surface)
export function Logo({ className, height = 28 }) {
  const theme = useUiStore((s) => s.theme)
  const src = theme === 'serenity-dark' ? '/logo-light.png' : '/logo-dark.png'
  return (
    <img
      src={src}
      height={height}
      alt="Serenity Cloud"
      className={cn('block w-auto', className)}
      style={{ height }}
    />
  )
}

// Compact square mark (cloud icon only).
export function LogoMark({ className, size = 28 }) {
  return (
    <img
      src="/favicon.png"
      width={size}
      height={size}
      alt="Serenity Cloud"
      className={cn('rounded-md', className)}
    />
  )
}
