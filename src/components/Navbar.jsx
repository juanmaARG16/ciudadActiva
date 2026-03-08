import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const location = useLocation()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <header className="hidden sm:block bg-primary-800 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo.svg" alt="CiudadActiva" className="w-7 h-7" />
          <span className="font-display font-bold text-lg tracking-tight">CiudadActiva</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Inicio
          </Link>
          <Link
            to="/dashboard"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/dashboard' ? 'bg-white/20' : 'hover:bg-white/10'
            }`}
          >
            Mapa
          </Link>

          {user ? (
            <>
              <Link
                to="/reclamo/nuevo"
                className="ml-2 px-3 py-1.5 bg-accent-500 text-white rounded-lg text-sm font-semibold hover:bg-accent-600 transition-colors"
              >
                + Nuevo reclamo
              </Link>
              <Link to="/perfil" className="ml-2 flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <div className="w-6 h-6 bg-white/30 rounded-full flex items-center justify-center text-xs font-bold">
                  {profile?.full_name?.[0]?.toUpperCase() || '?'}
                </div>
                <span className="text-sm">{profile?.full_name?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleSignOut}
                className="ml-1 px-2 py-1.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                Salir
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1 ml-2">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
              >
                Ingresar
              </Link>
              <Link
                to="/registro"
                className="px-3 py-1.5 bg-accent-500 text-white rounded-lg text-sm font-semibold hover:bg-accent-600 transition-colors"
              >
                Registrarse
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
