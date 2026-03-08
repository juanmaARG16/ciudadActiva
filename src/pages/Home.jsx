import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClaims } from '../hooks/useClaims'
import { useAuth } from '../contexts/AuthContext'
import ClaimCard from '../components/ClaimCard'
import { CheckCircle2, Clock, AlertTriangle, MapPin, ChevronDown } from 'lucide-react'

const CITIES = [
  'Capitán Sarmiento', 'San Antonio de Areco', 'Carmen de Areco', 'Baradero',
  'San Pedro', 'Ramallo', 'Zárate', 'Campana', 'Escobar', 'Pilar',
  'Luján', 'Mercedes', 'Suipacha', 'General Viamonte', 'Chivilcoy',
  'Bragado', '9 de Julio', 'Junín', 'Lincoln', 'Pergamino',
  'Salto', 'Rojas', 'San Nicolás', 'Arrecifes', 'Colón', 'Exaltación de la Cruz',
].sort()

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
      <div className="skeleton h-40" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-1/3 rounded" />
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [stats, setStats] = useState({ total: 0, resuelto: 0, en_proceso: 0, pendiente: 0 })
  const [cityFilter, setCityFilter] = useState('')
  const [statsLoading, setStatsLoading] = useState(true)

  const { claims, loading } = useClaims({
    city: cityFilter || undefined,
    limit: 12,
  })

  useEffect(() => {
    function fetchStats() {
      if (loading) {
        setStatsLoading(true)
        return
      }

      const s = { total: claims.length, resuelto: 0, en_proceso: 0, pendiente: 0 }
      claims.forEach(c => { if (s[c.status] !== undefined) s[c.status]++ })
      setStats(s)
      setStatsLoading(false)
    }

    fetchStats()
  }, [claims, loading])

  const statItems = [
    { label: 'Total', value: stats.total, icon: MapPin, color: 'text-primary-800', bg: 'bg-primary-50' },
    { label: 'Resueltos', value: stats.resuelto, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'En proceso', value: stats.en_proceso, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Pendientes', value: stats.pendiente, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 pb-24 sm:pb-8">
      {/* Hero */}
      <section className="pt-6 pb-8">
        <div className="bg-gradient-to-br from-primary-800 to-primary-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute right-0 top-0 w-40 h-40 bg-white/5 rounded-full -translate-y-10 translate-x-10" />
          <div className="absolute right-8 bottom-0 w-24 h-24 bg-accent-500/20 rounded-full translate-y-8" />

          <div className="relative">
            <div className="flex items-center gap-2 mb-4">
              <img src="/logo.svg" alt="" className="w-8 h-8" />
              <span className="font-display font-bold text-xl">CiudadActiva</span>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl leading-tight mb-2">
              Tu voz,<br />tu ciudad.
            </h1>
            <p className="text-white/70 text-sm sm:text-base mb-6 max-w-xs">
              Registrá reclamos urbanos, seguí su resolución y hacé que tu municipio mejore.
            </p>
            {user ? (
              <button
                onClick={() => navigate('/reclamo/nuevo')}
                className="inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold px-5 py-3 rounded-xl transition-colors shadow-lg shadow-accent-500/30"
              >
                + Hacer un reclamo
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/registro')}
                  className="inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold px-5 py-3 rounded-xl transition-colors"
                >
                  Comenzar gratis
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="px-5 py-3 rounded-xl border border-white/30 text-white font-medium hover:bg-white/10 transition-colors text-sm"
                >
                  Ingresar
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mb-8">
        <h2 className="font-display font-bold text-lg text-gray-900 mb-3">Estado general</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {statItems.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <div className={`inline-flex p-2 rounded-xl ${bg} mb-2`}>
                <Icon size={16} className={color} />
              </div>
              <p className={`font-display font-bold text-2xl ${color}`}>
                {statsLoading ? (
                  <span className="skeleton inline-block w-8 h-7 rounded" />
                ) : value}
              </p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feed */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-lg text-gray-900">Últimos reclamos</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-primary-800 text-sm font-medium hover:underline"
          >
            Ver mapa →
          </button>
        </div>

        {/* City filter */}
        <div className="relative mb-4">
          <select
            value={cityFilter}
            onChange={e => setCityFilter(e.target.value)}
            className="w-full pl-4 pr-8 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 appearance-none"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")", backgroundPosition: 'right 12px center', backgroundRepeat: 'no-repeat' }}
          >
            <option value="">Todas las ciudades</option>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : claims.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="text-4xl mb-3">🏙️</div>
            <p className="font-semibold text-gray-700">Sin reclamos aún</p>
            <p className="text-gray-400 text-sm mt-1">
              {cityFilter ? `No hay reclamos en ${cityFilter}` : 'Sé el primero en hacer un reclamo'}
            </p>
            {user && (
              <button
                onClick={() => navigate('/reclamo/nuevo')}
                className="mt-4 px-4 py-2 bg-primary-800 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
              >
                Hacer el primer reclamo
              </button>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {claims.map(claim => <ClaimCard key={claim.id} claim={claim} />)}
          </div>
        )}
      </section>
    </div>
  )
}
