import { Link, useLocation } from 'react-router-dom'
import { Home, Map, PlusCircle, User } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function BottomNav() {
  const location = useLocation()
  const { user } = useAuth()

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const navItems = [
    { to: '/', icon: Home, label: 'Inicio' },
    { to: '/dashboard', icon: Map, label: 'Mapa' },
    { to: user ? '/reclamo/nuevo' : '/login', icon: PlusCircle, label: 'Reclamo', accent: true },
    { to: user ? '/perfil' : '/login', icon: User, label: 'Perfil' },
  ]

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 pb-safe">
      <div className="flex items-center justify-around h-16">
        {navItems.map(({ to, icon: Icon, label, accent }) => {
          const active = isActive(to)
          return (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 py-2"
            >
              {accent ? (
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  active
                    ? 'bg-primary-800 text-white shadow-lg shadow-primary-800/30'
                    : 'bg-accent-500 text-white shadow-md shadow-accent-500/30'
                }`}>
                  <Icon size={20} strokeWidth={2.5} />
                </div>
              ) : (
                <Icon
                  size={22}
                  className={active ? 'text-primary-800' : 'text-gray-400'}
                  strokeWidth={active ? 2.5 : 2}
                />
              )}
              {!accent && (
                <span className={`text-xs font-medium ${active ? 'text-primary-800' : 'text-gray-400'}`}>
                  {label}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
