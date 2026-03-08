import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

const CITIES = [
  'Capitán Sarmiento', 'San Antonio de Areco', 'Carmen de Areco', 'Baradero',
  'San Pedro', 'Ramallo', 'Zárate', 'Campana', 'Escobar', 'Pilar',
  'Luján', 'Mercedes', 'Suipacha', 'General Viamonte', 'Chivilcoy',
  'Bragado', '9 de Julio', 'Junín', 'Lincoln', 'Pergamino',
  'Salto', 'Rojas', 'San Nicolás', 'Arrecifes', 'Colón',
  'Exaltación de la Cruz',
].sort()

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    city: '', province: 'Buenos Aires',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: null }))
  }

  function validate() {
    const errs = {}
    if (!form.fullName.trim()) errs.fullName = 'El nombre es requerido'
    if (!form.email) errs.email = 'El email es requerido'
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Email inválido'
    if (!form.password) errs.password = 'La contraseña es requerida'
    else if (form.password.length < 6) errs.password = 'Mínimo 6 caracteres'
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Las contraseñas no coinciden'
    if (!form.city) errs.city = 'Seleccioná tu ciudad'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await signUp({
        email: form.email,
        password: form.password,
        fullName: form.fullName.trim(),
        city: form.city,
        province: form.province,
      })
      toast.success('¡Cuenta creada! Podés ingresar ahora.')
      navigate('/login')
    } catch (err) {
      const msgs = {
        'User already registered': 'Ya existe una cuenta con ese email',
        'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres',
      }
      toast.error(msgs[err.message] || 'Error al crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { id: 'fullName', label: 'Nombre completo', type: 'text', placeholder: 'Juan Pérez', autoComplete: 'name' },
    { id: 'email', label: 'Email', type: 'email', placeholder: 'tu@email.com', autoComplete: 'email' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-6 py-8">
        <div className="w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-white/15 rounded-2xl mb-3">
              <img src="/logo.svg" alt="CiudadActiva" className="w-9 h-9" />
            </div>
            <h1 className="font-display font-bold text-2xl text-white">Crear cuenta</h1>
            <p className="text-white/60 text-sm mt-0.5">Unite a tu comunidad</p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {fields.map(({ id, label, type, placeholder, autoComplete }) => (
                <div key={id}>
                  <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor={id}>
                    {label}
                  </label>
                  <input
                    id={id}
                    type={type}
                    autoComplete={autoComplete}
                    value={form[id]}
                    onChange={e => set(id, e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl border text-gray-900 placeholder-gray-400 text-sm ${
                      errors[id] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder={placeholder}
                  />
                  {errors[id] && <p className="mt-0.5 text-xs text-red-600">{errors[id]}</p>}
                </div>
              ))}

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={e => set('password', e.target.value)}
                    className={`w-full px-4 py-2.5 pr-10 rounded-xl border text-sm ${
                      errors.password ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder="Mínimo 6 caracteres"
                  />
                  <button type="button" onClick={() => setShowPassword(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="mt-0.5 text-xs text-red-600">{errors.password}</p>}
              </div>

              {/* Confirm password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="confirmPassword">
                  Repetir contraseña
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={e => set('confirmPassword', e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm ${
                    errors.confirmPassword ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                  }`}
                  placeholder="Repetí tu contraseña"
                />
                {errors.confirmPassword && <p className="mt-0.5 text-xs text-red-600">{errors.confirmPassword}</p>}
              </div>

              {/* City selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="city">
                  Ciudad
                </label>
                <select
                  id="city"
                  value={form.city}
                  onChange={e => set('city', e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm appearance-none bg-no-repeat ${
                    errors.city ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                  }`}
                  style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")", backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                >
                  <option value="">Seleccioná tu ciudad</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.city && <p className="mt-0.5 text-xs text-red-600">{errors.city}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-800 text-white py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 disabled:opacity-50 transition-colors mt-1"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creando cuenta...
                  </span>
                ) : 'Crear cuenta'}
              </button>
            </form>

            <p className="text-center mt-4 text-sm text-gray-500">
              ¿Ya tenés cuenta?{' '}
              <Link to="/login" className="text-primary-800 font-semibold hover:underline">Ingresá</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
