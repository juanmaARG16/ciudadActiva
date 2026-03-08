export const CATEGORIES = {
  bache: { label: 'Bache', emoji: '🕳️', color: 'bg-orange-100 text-orange-700' },
  luminaria: { label: 'Luminaria', emoji: '💡', color: 'bg-yellow-100 text-yellow-700' },
  basura: { label: 'Basura', emoji: '🗑️', color: 'bg-green-100 text-green-700' },
  inundacion: { label: 'Inundación', emoji: '🌊', color: 'bg-blue-100 text-blue-700' },
  arbolado: { label: 'Arbolado', emoji: '🌳', color: 'bg-emerald-100 text-emerald-700' },
  transporte: { label: 'Transporte', emoji: '🚌', color: 'bg-indigo-100 text-indigo-700' },
  seguridad: { label: 'Seguridad', emoji: '🔒', color: 'bg-red-100 text-red-700' },
  otro: { label: 'Otro', emoji: '📋', color: 'bg-gray-100 text-gray-700' },
}

export default function CategoryIcon({ category, size = 'sm' }) {
  const cat = CATEGORIES[category] || CATEGORIES.otro
  const sizeClass = size === 'lg' ? 'px-3 py-1.5 text-sm gap-1.5' : 'px-2 py-0.5 text-xs gap-1'

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${cat.color} ${sizeClass}`}>
      <span>{cat.emoji}</span>
      <span>{cat.label}</span>
    </span>
  )
}
