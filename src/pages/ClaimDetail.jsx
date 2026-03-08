import { useState, lazy, Suspense } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useClaimDetail } from '../hooks/useClaims'
import { useAuth } from '../contexts/AuthContext'
import StatusBadge from '../components/StatusBadge'
import CategoryIcon from '../components/CategoryIcon'
import toast from 'react-hot-toast'
import { formatDistanceToNow, format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ThumbsUp, MapPin, User, Clock, Send, Shield } from 'lucide-react'

const MapView = lazy(() => import('../components/MapView'))
const API_BASE_URL = 'https://f3yiag8l79.execute-api.sa-east-1.amazonaws.com/ciudad'

function parseBackendError(data, fallbackMessage) {
  if (!data) return fallbackMessage
  if (Array.isArray(data.Errors) && data.Errors.length > 0) {
    const firstError = data.Errors[0]
    if (typeof firstError === 'string') return firstError
    if (firstError?.message) return firstError.message
  }
  return fallbackMessage
}

export default function ClaimDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, profile, isOfficial, token } = useAuth()
  const { claim, loading, error, refetch } = useClaimDetail(id)

  const [voting, setVoting] = useState(false)
  const [response, setResponse] = useState({ message: '', newStatus: '' })
  const [sendingResponse, setSendingResponse] = useState(false)

  async function handleVote() {
    if (!user) { navigate('/login'); return }
    setVoting(true)
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined

      const newVoteResp = await axios.post(
        `${API_BASE_URL}/new_vote`,
        {
          claim_id: id,
          user_id: user.id,
        },
        { headers },
      )
      const newVoteResult = newVoteResp?.data

      if (newVoteResult?.ErrorCode !== 0) {
        throw new Error(parseBackendError(newVoteResult, 'Error al votar'))
      }

      const updateVoteResp = await axios.post(
        `${API_BASE_URL}/update_claim_vote`,
        {
          claim_id: id,
          new_vote: (claim?.votes || 0) + 1,
        },
        { headers },
      )
      const updateVoteResult = updateVoteResp?.data

      if (updateVoteResult?.ErrorCode !== 0) {
        throw new Error(parseBackendError(updateVoteResult, 'Error al actualizar votos'))
      }

      toast.success('¡Voto registrado!')
      refetch()
    } catch (err) {
      const backendMessage = err.response?.data
        ? parseBackendError(err.response.data, 'Error al votar')
        : err.message

      if ((backendMessage || '').toLowerCase().includes('ya vot')) {
        toast.error('Ya votaste este reclamo')
      } else {
        toast.error(backendMessage || 'Error al votar')
      }
    } finally {
      setVoting(false)
    }
  }

  async function handleResponse(e) {
    e.preventDefault()
    if (!response.message.trim()) { toast.error('Escribí una respuesta'); return }
    setSendingResponse(true)
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined

      const newResponsePayload = {
        claim_id: id,
        official_id: user.id,
        message: response.message.trim(),
        new_status: response.newStatus || null,
      }

      const createResp = await axios.post(
        `${API_BASE_URL}/new_response`,
        newResponsePayload,
        { headers },
      )
      const createResult = createResp?.data

      if (createResult?.ErrorCode !== 0) {
        throw new Error(parseBackendError(createResult, 'Error al publicar la respuesta'))
      }

      // Update status if changed
      if (response.newStatus) {
        const updateResp = await axios.post(
          `${API_BASE_URL}/update_claim_status`,
          { claim_id: id, new_status: response.newStatus },
          { headers },
        )
        const updateResult = updateResp?.data

        if (updateResult?.ErrorCode !== 0) {
          throw new Error(parseBackendError(updateResult, 'Error al actualizar el estado'))
        }
      }

      setResponse({ message: '', newStatus: '' })
      toast.success('Respuesta publicada correctamente')
      refetch()
    } catch (err) {
      const backendMessage = err.response?.data
        ? parseBackendError(err.response.data, 'Error al publicar la respuesta')
        : err.message
      toast.error(backendMessage || 'Error al publicar la respuesta')
    } finally {
      setSendingResponse(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-4 pb-24 space-y-4">
        <div className="skeleton h-8 w-8 rounded-xl" />
        <div className="skeleton h-56 rounded-2xl" />
        <div className="skeleton h-6 w-1/2 rounded" />
        <div className="skeleton h-20 rounded-2xl" />
      </div>
    )
  }

  if (error || !claim) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-12 text-center">
        <p className="text-gray-500">No se encontró el reclamo</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary-800 font-medium">
          ← Volver
        </button>
      </div>
    )
  }

  const timeAgo = formatDistanceToNow(new Date(claim.created_at), { addSuffix: true, locale: es })

  return (
    <div className="max-w-2xl mx-auto px-4 pt-4 pb-28 sm:pb-8">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver
      </button>

      {/* Image */}
      {claim.image_url && (
        <div className="rounded-2xl overflow-hidden mb-4 -mx-4 sm:mx-0">
          <img
            src={claim.image_url}
            alt={claim.title}
            className="w-full max-h-72 object-cover"
          />
        </div>
      )}

      {/* Title & badges */}
      <div className="flex flex-wrap gap-2 mb-2">
        <StatusBadge status={claim.status} size="lg" />
        <CategoryIcon category={claim.category} size="lg" />
      </div>

      <h1 className="font-display font-bold text-2xl text-gray-900 mb-3 leading-tight">
        {claim.title}
      </h1>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-4">
        <span className="flex items-center gap-1">
          <MapPin size={13} />
          {claim.city}, {claim.province}
        </span>
        <span className="flex items-center gap-1">
          <User size={13} />
          {claim.profiles?.full_name}
        </span>
        <span className="flex items-center gap-1">
          <Clock size={13} />
          {timeAgo}
        </span>
      </div>

      {/* Description */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 mb-4">
        <p className="text-gray-700 text-sm leading-relaxed">{claim.description}</p>
      </div>

      {/* Address & map */}
      {(claim.address || (claim.latitude && claim.longitude)) && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden mb-4">
          {claim.address && (
            <div className="px-4 py-3 flex items-center gap-2 text-sm text-gray-700 border-b border-gray-50">
              <MapPin size={14} className="text-primary-800" />
              {claim.address}
            </div>
          )}
          {claim.latitude && claim.longitude && (
            <Suspense fallback={<div className="h-40 skeleton" />}>
              <MapView
                claims={[claim]}
                center={[claim.latitude, claim.longitude]}
                zoom={16}
                height="180px"
              />
            </Suspense>
          )}
        </div>
      )}

      {/* Vote button */}
      <button
        onClick={handleVote}
        disabled={voting}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-primary-50 hover:text-primary-800 text-gray-700 font-medium text-sm transition-colors mb-6 disabled:opacity-50"
      >
        <ThumbsUp size={16} />
        {claim.votes || 0} personas apoyan este reclamo
      </button>

      {/* Responses */}
      <div className="mb-4">
        <h2 className="font-display font-bold text-base text-gray-900 mb-3">
          Respuestas oficiales {claim.responses?.length > 0 && `(${claim.responses.length})`}
        </h2>

        {!claim.responses?.length ? (
          <div className="bg-gray-50 rounded-2xl p-6 text-center text-sm text-gray-400">
            Aún no hay respuestas oficiales
          </div>
        ) : (
          <div className="space-y-3">
            {claim.responses.map(resp => (
              <div key={resp.id} className="bg-white rounded-2xl border border-gray-100 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
                    <Shield size={13} className="text-primary-800" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{resp.profiles?.full_name}</p>
                    <p className="text-xs text-gray-400">
                      {format(new Date(resp.created_at), "d MMM yyyy, HH:mm", { locale: es })}
                    </p>
                  </div>
                  {resp.new_status && (
                    <div className="ml-auto">
                      <StatusBadge status={resp.new_status} />
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{resp.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Official response panel */}
      {isOfficial && (
        <div className="bg-primary-50 rounded-2xl border border-primary-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Shield size={16} className="text-primary-800" />
            <h3 className="font-semibold text-primary-900 text-sm">Panel de funcionario</h3>
          </div>
          <form onSubmit={handleResponse} className="space-y-3">
            <textarea
              value={response.message}
              onChange={e => setResponse(r => ({ ...r, message: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl border border-primary-200 bg-white text-sm text-gray-900 placeholder-gray-400 resize-none"
              placeholder="Escribí la respuesta oficial..."
            />
            <div className="flex gap-2">
              <select
                value={response.newStatus}
                onChange={e => setResponse(r => ({ ...r, newStatus: e.target.value }))}
                className="flex-1 px-3 py-2.5 rounded-xl border border-primary-200 bg-white text-sm text-gray-700 appearance-none"
              >
                <option value="">No cambiar estado</option>
                <option value="en_proceso">→ En proceso</option>
                <option value="resuelto">→ Resuelto</option>
                <option value="rechazado">→ Rechazado</option>
                <option value="pendiente">→ Pendiente</option>
              </select>
              <button
                type="submit"
                disabled={sendingResponse || !response.message.trim()}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-primary-800 text-white rounded-xl font-medium text-sm hover:bg-primary-700 disabled:opacity-50 transition-colors"
              >
                {sendingResponse ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : <Send size={14} />}
                Publicar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
