import { useState, useCallback } from 'react'

export function useGeolocation() {
  const [position, setPosition] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Tu dispositivo no soporta geolocalización')
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        })
        setLoading(false)
      },
      (err) => {
        const messages = {
          1: 'Permiso de ubicación denegado. Habilitá la ubicación en tu dispositivo.',
          2: 'No se pudo determinar tu ubicación. Intentá de nuevo.',
          3: 'Se agotó el tiempo para obtener la ubicación. Intentá de nuevo.',
        }
        setError(messages[err.code] || 'Error al obtener la ubicación')
        setLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    )
  }, [])

  return { position, error, loading, getLocation }
}
