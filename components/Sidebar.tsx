'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

const navItems = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: '⚡',
    description: 'Oportunidades',
  },
  {
    href: '/signals',
    label: 'Explorador',
    icon: '🔍',
    description: 'Señales',
  },
  {
    href: '/diario',
    label: 'El Diario',
    icon: '📊',
    description: 'Reportes',
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-64 h-screen bg-mako-card border-r border-mako-border flex flex-col fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-mako-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-mako-purple flex items-center justify-center text-white font-bold text-sm shadow-md glow-purple">
            M
          </div>
          <div>
            <div className="text-mako-text font-bold text-lg leading-none">MAKO</div>
            <div className="text-mako-muted text-xs tracking-wider mt-0.5">Intelligence</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map(item => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-mako-purple/15 border border-mako-purple/30 text-mako-purple-light'
                  : 'text-mako-muted hover:bg-mako-bg hover:text-mako-text border border-transparent'
              }`}
            >
              <span className="text-lg w-6 text-center">{item.icon}</span>
              <div>
                <div className={`text-sm font-medium ${isActive ? 'text-mako-purple-light' : ''}`}>
                  {item.label}
                </div>
                <div className="text-xs text-mako-muted">{item.description}</div>
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-mako-border space-y-2">
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="w-2 h-2 rounded-full bg-mako-teal animate-pulse-slow" />
          <span className="text-mako-muted text-xs">Sistema activo</span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-mako-muted hover:bg-mako-bg hover:text-red-400 transition-all duration-200 text-sm border border-transparent hover:border-red-400/20"
        >
          <span className="text-base">🚪</span>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  )
}
