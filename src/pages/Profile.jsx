import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useClaims } from '../hooks/useClaims'
import ClaimCard from '../components/ClaimCard'
import toast from 'react-hot-toast'
import { LogOut, Shield, Edit2, Check, X, Camera } from 'lucide-react'

const CITIES = [
  'Capitán Sarmiento', 'San Antonio de Areco', 'Carmen de Areco', 'Baradero',
  'San Pedro', 'Ramallo', 'Zárate', 'Campana', 'Escobar', 'Pilar',
  'Luján', 'Mercedes', 'Suipacha', 'General Viamonte', 'Chivilcoy',
  'Bragado', '9 de Julio', 'Junín', 'Lincoln', 'Pergamino',
  'Salto', 'Rojas', 'San Nicolás', 'Arrecifes', 'Colón', 'Exaltación de la Cruz',
].sort()

export default function Profile() {
  const { user, profile, signOut, updateProfile } = useAuth()
  const navigate = useNavigate()

  const { claims, loading: claimsLoading } = useClaims({ userId: user?.id })
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ full_name: profile?.full_name || '', city: profile?.city || '' })
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!form.full_name.trim()) { toast.error('El nombre es requerido'); return }
    if (!form.city) { toast.error('Seleccioná una ciudad'); return }
    setSaving(true)
    try {
      await updateProfile({ full_name: form.full_name.trim(), city: form.city })
      setEditing(false)
      toast.success('Perfil actualizado')
    } catch {
      toast.error('Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/')
      toast.success('Sesión cerrada')
    } catch {
      toast.error('Error al cerrar sesión')
    }
  }

  const statsMap = claims.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1
    return acc
  }, {})

  const initials = profile?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'

  return (
    <div className="max-w-2xl mx-auto px-4 pt-4 pb-28 sm:pb-8">
      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="font-display font-bold text-xl text-primary-800">{initials}</span>
              )}
            </div>
            <div
              className="absolute -bottom-1 -right-1 w-6 h-6 bg-gray-500 text-white rounded-full flex items-center justify-center opacity-70"
              title="Carga de avatar deshabilitada"
            >
              <Camera size={12} />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-2">
                <input
                  value={form.full_name}
                  onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm font-semibold text-gray-900"
                  placeholder="Nombre completo"
                />
                <select
                  value={form.city}
                  onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm"
                >
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-1 px-3 py-1.5 bg-primary-800 text-white rounded-lg text-xs font-medium disabled:opacity-50"
                  >
                    {saving ? <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" /> : <Check size={12} />}
                    Guardar
                  </button>
                  <button
                    onClick={() => { setEditing(false); setForm({ full_name: profile?.full_name, city: profile?.city }) }}
                    className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-medium"
                  >
                    <X size={12} /> Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-bold text-lg text-gray-900 truncate">{profile?.full_name}</h2>
                  {profile?.role !== 'citizen' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary-100 text-primary-800 rounded-full text-xs font-semibold">
                      <Shield size={10} /> Funcionario
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">{profile?.email}</p>
                <p className="text-sm text-gray-500">{profile?.city}, {profile?.province}</p>
                <button
                  onClick={() => setEditing(true)}
                  className="mt-2 flex items-center gap-1 text-xs text-primary-800 font-medium hover:underline"
                >
                  <Edit2 size={11} /> Editar perfil
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* My claims stats */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[
          { label: 'Total', value: claims.length, color: 'text-gray-800' },
          { label: 'Pendiente', value: statsMap.pendiente || 0, color: 'text-red-600' },
          { label: 'En proceso', value: statsMap.en_proceso || 0, color: 'text-amber-600' },
          { label: 'Resuelto', value: statsMap.resuelto || 0, color: 'text-green-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className={`font-display font-bold text-xl ${color}`}>{value}</p>
            <p className="text-xs text-gray-400 mt-0.5 leading-tight">{label}</p>
          </div>
        ))}
      </div>

      {/* Claims list */}
      <h3 className="font-display font-bold text-base text-gray-900 mb-3">Mis reclamos</h3>
      {claimsLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      ) : claims.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
          <p className="text-2xl mb-2">📋</p>
          <p className="text-gray-500 text-sm">Todavía no hiciste ningún reclamo</p>
          <button
            onClick={() => navigate('/reclamo/nuevo')}
            className="mt-3 px-4 py-2 bg-primary-800 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
          >
            Hacer mi primer reclamo
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {claims.map(claim => <ClaimCard key={claim.id} claim={claim} />)}
        </div>
      )}

      {/* Sign out */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-red-500 hover:text-red-700 font-medium text-sm transition-colors"
        >
          <LogOut size={16} />
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
