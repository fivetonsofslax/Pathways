'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/admin/assembler',  label: 'Assembler',  icon: '⊕' },
  { href: '/admin/curator',    label: 'Curator',    icon: '⊞' },
  { href: '/admin/influencer', label: 'Influencer', icon: '⊗' },
  { href: '/admin/settings',   label: 'Settings',   icon: '⊙' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="surface-admin min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 flex flex-col border-r border-[#2A2A2A]">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-[#2A2A2A]">
          <span className="font-display text-lg tracking-tight text-paper">
            PATHWAYS
          </span>
          <div className="h-px w-6 bg-signal mt-1" />
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV.map(item => {
            const active = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-md
                  font-mono text-xs uppercase tracking-widest
                  transition-colors
                  ${active
                    ? 'bg-[#1F1F1F] text-signal'
                    : 'text-smoke hover:text-paper hover:bg-[#161616]'
                  }
                `}
              >
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#2A2A2A]">
          <Link
            href="/explore"
            target="_blank"
            className="font-mono text-[10px] uppercase tracking-widest text-smoke hover:text-paper transition-colors"
          >
            View Site ↗
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  )
}
