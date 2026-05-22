import { NavLink } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { Logo } from './Logo.jsx'
import { cn } from '../../lib/cn.js'

const MAIN_NAV = [
  { to: '/overview', label: 'Overview' },
  { to: '/workloads', label: 'Workloads' },
  { to: '/metrics', label: 'Metrics' },
  { to: '/logs', label: 'Logs' },
  { to: '/alerts', label: 'Alerts' },
  { to: '/settings', label: 'Settings' },
]

const ADMIN_NAV = [
  { to: '/projects', label: 'Projects' },
  { to: '/team', label: 'Team' },
  { to: '/audit', label: 'Audit log' },
]

const MORE_NAV = [
  { href: 'https://console.substrate.ai', label: 'Console' },
  { href: 'https://docs.substrate.ai', label: 'Docs' },
]

function Item({ to, label }) {
  return (
    <NavLink
      to={to}
      data-nav={label.toLowerCase().replace(/\s+/g, '-')}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-2 rounded-md px-3 py-2.5 font-mono text-[13px] text-base-content/70 transition',
          'hover:bg-base-200 hover:text-base-content',
          isActive &&
            'bg-primary/10 text-primary ring-1 ring-primary/25',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-primary" />
          )}
          <span>{label}</span>
        </>
      )}
    </NavLink>
  )
}

function ExternalItem({ href, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-2 rounded-md px-3 py-2.5 font-mono text-[13px] text-base-content/70 transition hover:bg-base-200 hover:text-base-content"
    >
      <span>{label}</span>
      <ExternalLink
        size={12}
        className="ml-auto text-base-content/40 opacity-0 transition group-hover:opacity-100"
      />
    </a>
  )
}

export function Sidebar() {
  return (
    <aside
      data-tour="sidebar"
      className="hidden h-full w-60 shrink-0 flex-col border-r border-base-300 bg-base-100 px-4 py-5 lg:flex"
    >
      <div className="px-3 pb-7 pt-2">
        <Logo height={48} className="max-w-full" />
      </div>

      <div className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        Workspace
      </div>
      <nav className="flex flex-col gap-1">
        {MAIN_NAV.map((item) => (
          <Item key={item.to} {...item} />
        ))}
      </nav>

      <div className="mt-8 px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        Admin
      </div>
      <nav className="flex flex-col gap-1">
        {ADMIN_NAV.map((item) => (
          <Item key={item.to} {...item} />
        ))}
      </nav>

      <div className="mt-auto px-3 pb-2 pt-8 font-mono text-[10px] uppercase tracking-[0.18em] text-base-content/40">
        More
      </div>
      <nav className="flex flex-col gap-1">
        {MORE_NAV.map((item) => (
          <ExternalItem key={item.href} {...item} />
        ))}
      </nav>

      <div className="px-3 pt-5 font-mono text-[10px] tracking-[0.08em] text-base-content/30">
        © {new Date().getFullYear()} substrate.ai
      </div>
      <div className="px-3 pt-1 font-code text-[10px] tracking-[0.08em] text-base-content/30">
        build {__APP_VERSION__}
      </div>
    </aside>
  )
}
