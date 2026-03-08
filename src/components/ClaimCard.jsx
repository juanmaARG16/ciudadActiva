import { useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { ThumbsUp, MapPin, MessageCircle } from 'lucide-react'
import StatusBadge from './StatusBadge'
import CategoryIcon from './CategoryIcon'

export default function ClaimCard({ claim }) {
  const navigate = useNavigate()

  const timeAgo = formatDistanceToNow(new Date(claim.created_at), {
    addSuffix: true,
    locale: es,
  })

  return (
    <article
      onClick={() => navigate(`/reclamo/${claim.id}`)}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow duration-200 animate-fade-in"
    >
      {claim.image_url && (
        <div className="relative h-40 sm:h-48 overflow-hidden">
          <img
            src={claim.image_url}
            alt={claim.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute top-2 right-2">
            <StatusBadge status={claim.status} />
          </div>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex flex-wrap gap-1.5">
            <CategoryIcon category={claim.category} />
            {!claim.image_url && <StatusBadge status={claim.status} />}
          </div>
        </div>

        <h3 className="font-semibold text-gray-900 text-base leading-snug mb-1 line-clamp-2">
          {claim.title}
        </h3>

        {claim.description && (
          <p className="text-gray-500 text-sm line-clamp-2 mb-3">{claim.description}</p>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-50">
          <div className="flex items-center gap-1">
            <MapPin size={11} />
            <span>{claim.city}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <ThumbsUp size={11} />
              {claim.votes || 0}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle size={11} />
              {claim.responses?.length || 0}
            </span>
            <span>{timeAgo}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
