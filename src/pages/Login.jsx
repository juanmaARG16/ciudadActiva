import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff, MapPin } from 'lucide-react'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  function validate() {
    const errs = {}
    if (!form.email) errs.email = 'El email es requerido'
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Email inválido'
    if (!form.password) errs.password = 'La contraseña es requerida'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      await signIn(form)
      toast.success('¡Bienvenido de vuelta!')
      navigate(from, { replace: true })
    } catch (err) {
      const msgs = {
        'Invalid login credentials': 'Email o contraseña incorrectos',
        'Email not confirmed': 'Confirmá tu email antes de ingresar',
      }
      toast.error(msgs[err.message] || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex flex-col">
      {/* Top illustration */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/15 rounded-2xl mb-4">
              <img src="/logo.svg" alt="CiudadActiva" className="w-10 h-10" />
            </div>
            <h1 className="font-display font-bold text-3xl text-white">CiudadActiva</h1>
            <p className="text-white/60 mt-1 text-sm">Tu voz, tu ciudad</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl p-6 shadow-2xl">
            <h2 className="font-display font-bold text-xl text-gray-900 mb-5">Ingresar</h2>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={e => {
                    setForm(f => ({ ...f, email: e.target.value }))
                    setErrors(er => ({ ...er, email: null }))
                  }}
                  className={`w-full px-4 py-3 rounded-xl border text-gray-900 placeholder-gray-400 text-sm transition-colors ${
                    errors.email ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                  }`}
                  placeholder="tu@email.com"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={e => {
                      setForm(f => ({ ...f, password: e.target.value }))
                      setErrors(er => ({ ...er, password: null }))
                    }}
                    className={`w-full px-4 py-3 pr-10 rounded-xl border text-gray-900 placeholder-gray-400 text-sm transition-colors ${
                      errors.password ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                    }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary-800 text-white py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Ingresando...
                  </span>
                ) : 'Ingresar'}
              </button>
            </form>

            <p className="text-center mt-5 text-sm text-gray-500">
              ¿No tenés cuenta?{' '}
              <Link to="/registro" className="text-primary-800 font-semibold hover:underline">
                Registrate
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* City silhouette decoration */}
      <div className="h-20 overflow-hidden opacity-20">
        <svg viewBox="0 0 400 80" preserveAspectRatio="xMidYMax meet" className="w-full">
          <path d="M0,80 L0,50 L20,50 L20,30 L40,30 L40,50 L60,50 L60,20 L70,20 L70,10 L80,10 L80,20 L90,20 L90,50 L110,50 L110,35 L130,35 L130,50 L150,50 L150,25 L160,25 L160,15 L170,15 L170,25 L180,25 L180,50 L200,50 L200,40 L220,40 L220,50 L240,50 L240,30 L260,30 L260,50 L280,50 L280,20 L290,20 L290,50 L310,50 L310,35 L330,35 L330,50 L350,50 L350,25 L370,25 L370,50 L400,50 L400,80 Z" fill="white"/>
        </svg>
      </div>
    </div>
  )
}
