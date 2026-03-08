import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import CategoryIcon from './CategoryIcon'
import 'leaflet/dist/leaflet.css';
// Fix default leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const statusColors = {
  pendiente: '#ef4444',
  en_proceso: '#f59e0b',
  resuelto: '#22c55e',
  rechazado: '#6b7280',
}

function createIcon(status) {
  const color = statusColors[status] || '#6b7280'
  return L.divIcon({
    className: '',
    html: `<div style="
      width:14px; height:14px; border-radius:50%;
      background:${color}; border:2.5px solid white;
      box-shadow:0 2px 6px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  })
}

function RecenterMap({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.flyTo(center, map.getZoom(), { animate: true, duration: 1 })
  }, [center, map])
  return null
}

export default function MapView({ claims = [], center = [-34.1833, -59.3833], zoom = 13, height = '60vh' }) {
  const navigate = useNavigate()

  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden z-0">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />

        {claims
          .filter(c => c.latitude && c.longitude)
          .map(claim => (
            <Marker
              key={claim.id}
              position={[claim.latitude, claim.longitude]}
              icon={createIcon(claim.status)}
            >
              <Popup maxWidth={240} className="custom-popup">
                <div className="p-3 min-w-[200px]">
                  {claim.image_url && (
                    <img
                      src={claim.image_url}
                      alt={claim.title}
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                  )}
                  <div className="flex flex-wrap gap-1 mb-1.5">
                    <StatusBadge status={claim.status} />
                    <CategoryIcon category={claim.category} />
                  </div>
                  <p className="font-semibold text-gray-900 text-sm leading-snug mb-2">{claim.title}</p>
                  <button
                    onClick={() => navigate(`/reclamo/${claim.id}`)}
                    className="w-full bg-primary-800 text-white text-xs font-medium py-1.5 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Ver detalle →
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  )
}
