const STATUS_CONFIG = {
  pendiente: { label: 'Pendiente', className: 'bg-red-100 text-red-700 border-red-200' },
  en_proceso: { label: 'En proceso', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  resuelto: { label: 'Resuelto', className: 'bg-green-100 text-green-700 border-green-200' },
  rechazado: { label: 'Rechazado', className: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pendiente
  const sizeClass = size === 'lg' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.className} ${sizeClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === 'pendiente' ? 'bg-red-500' :
        status === 'en_proceso' ? 'bg-amber-500' :
        status === 'resuelto' ? 'bg-green-500' : 'bg-gray-400'
      }`} />
      {config.label}
    </span>
  )
}
