import { useState, lazy, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClaims } from '../hooks/useClaims'
import { useAuth } from '../contexts/AuthContext'
import ClaimCard from '../components/ClaimCard'
import StatusBadge from '../components/StatusBadge'
import { Filter, Plus, X, MapPin } from 'lucide-react'
import { CATEGORIES } from '../components/CategoryIcon'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

const MapView = lazy(() => import('../components/MapView'))

const CITIES = [
  'Capitán Sarmiento', 'San Antonio de Areco', 'Carmen de Areco', 'Baradero',
  'San Pedro', 'Ramallo', 'Zárate', 'Campana', 'Escobar', 'Pilar',
  'Luján', 'Mercedes', 'Suipacha', 'General Viamonte', 'Chivilcoy',
  'Bragado', '9 de Julio', 'Junín', 'Lincoln', 'Pergamino',
  'Salto', 'Rojas', 'San Nicolás', 'Arrecifes', 'Colón', 'Exaltación de la Cruz',
].sort()

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [showFilters, setShowFilters] = useState(false)
  const [showList, setShowList] = useState(false)
  const [filters, setFilters] = useState({
    city: profile?.city || '',
    category: '',
    status: '',
  })

  const { claims, loading, total } = useClaims(filters)

  function setFilter(key, value) {
    setFilters(f => ({ ...f, [key]: value }))
  }

  function clearFilters() {
    setFilters({ city: '', category: '', status: '' })
  }

  const activeFiltersCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] sm:flex-row sm:h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Map area */}
      <div className="relative flex-1 min-h-0">
        <Suspense fallback={
          <div className="flex items-center justify-center h-full bg-gray-100">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary-800 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-sm text-gray-500">Cargando mapa...</p>
            </div>
          </div>
        }>
          <MapView claims={claims} height="100%" />
        </Suspense>

        {/* Top controls */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium shadow-md transition-colors ${
              activeFiltersCount > 0
                ? 'bg-primary-800 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter size={14} />
            Filtros {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </button>

          <button
            onClick={() => setShowList(!showList)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white rounded-xl text-sm font-medium text-gray-700 shadow-md hover:bg-gray-50"
          >
            <MapPin size={14} />
            {total} reclamos
          </button>

          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className="p-2 bg-white rounded-xl shadow-md text-gray-500 hover:text-red-500"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="absolute top-14 left-3 right-3 sm:right-auto sm:w-72 z-10 bg-white rounded-2xl shadow-xl p-4 animate-slide-up">
            <h3 className="font-semibold text-sm text-gray-900 mb-3">Filtrar reclamos</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Ciudad</label>
                <select
                  value={filters.city}
                  onChange={e => setFilter('city', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50"
                >
                  <option value="">Todas</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Categoría</label>
                <select
                  value={filters.category}
                  onChange={e => setFilter('category', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50"
                >
                  <option value="">Todas</option>
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>{v.emoji} {v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Estado</label>
                <select
                  value={filters.status}
                  onChange={e => setFilter('status', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50"
                >
                  <option value="">Todos</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En proceso</option>
                  <option value="resuelto">Resuelto</option>
                  <option value="rechazado">Rechazado</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 left-3 z-10 bg-white/95 backdrop-blur-sm rounded-xl shadow-md px-3 py-2">
          <div className="flex items-center gap-3 text-xs text-gray-600">
            {[
              { s: 'pendiente', c: 'bg-red-500', l: 'Pendiente' },
              { s: 'en_proceso', c: 'bg-amber-500', l: 'En proceso' },
              { s: 'resuelto', c: 'bg-green-500', l: 'Resuelto' },
            ].map(({ c, l }) => (
              <span key={l} className="flex items-center gap-1">
                <span className={`w-2.5 h-2.5 rounded-full ${c}`} />
                {l}
              </span>
            ))}
          </div>
        </div>

        {/* FAB */}
        {user && (
          <button
            onClick={() => navigate('/reclamo/nuevo')}
            className="absolute bottom-4 right-4 z-10 w-12 h-12 bg-primary-800 text-white rounded-full shadow-xl flex items-center justify-center hover:bg-primary-700 transition-colors"
          >
            <Plus size={22} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Side panel on desktop / Drawer on mobile */}
      {showList && (
        <div className="sm:w-80 bg-white border-t sm:border-t-0 sm:border-l border-gray-200 flex flex-col max-h-[50vh] sm:max-h-full overflow-hidden">
          <div className="p-3 border-b border-gray-100 flex items-center justify-between">
            <span className="font-semibold text-sm text-gray-900">{total} reclamos</span>
            <button onClick={() => setShowList(false)} className="p-1 text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-gray-50">
            {loading ? (
              <div className="p-4 text-center text-sm text-gray-400">Cargando...</div>
            ) : claims.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-400">No hay reclamos con estos filtros</div>
            ) : (
              claims.map(claim => (
                <div
                  key={claim.id}
                  onClick={() => navigate(`/reclamo/${claim.id}`)}
                  className="p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <StatusBadge status={claim.status} />
                  </div>
                  <p className="font-medium text-sm text-gray-900 mt-1 line-clamp-1">{claim.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <MapPin size={10} />
                    {claim.city} · {formatDistanceToNow(new Date(claim.created_at), { addSuffix: true, locale: es })}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
