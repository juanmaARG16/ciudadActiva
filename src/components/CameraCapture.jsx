import { useRef, useState } from 'react'
import { Camera, Upload, X, RefreshCw } from 'lucide-react'

async function compressImage(file, maxWidth = 1200) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (e) => {
      const img = new Image()
      img.src = e.target.result
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let { width, height } = img
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob(
          (blob) => resolve(new File([blob], file.name, { type: 'image/jpeg' })),
          'image/jpeg',
          0.82
        )
      }
    }
  })
}

export default function CameraCapture({ onCapture }) {
  const cameraInputRef = useRef(null)
  const fileInputRef = useRef(null)
  const [preview, setPreview] = useState(null)
  const [processing, setProcessing] = useState(false)

  async function handleFile(file) {
    if (!file) return
    setProcessing(true)
    try {
      const compressed = await compressImage(file)
      const url = URL.createObjectURL(compressed)
      setPreview(url)
      onCapture(compressed)
    } finally {
      setProcessing(false)
    }
  }

  function handleClear() {
    setPreview(null)
    onCapture(null)
    if (cameraInputRef.current) cameraInputRef.current.value = ''
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="space-y-3">
      {preview ? (
        <div className="relative rounded-2xl overflow-hidden">
          <img src={preview} alt="Preview" className="w-full h-48 sm:h-64 object-cover" />
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70 transition-colors"
          >
            <X size={16} />
          </button>
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="absolute bottom-2 right-2 bg-white/90 text-gray-800 rounded-full px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 hover:bg-white transition-colors"
          >
            <RefreshCw size={14} />
            Retomar
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={processing}
            className="flex flex-col items-center justify-center gap-2 h-28 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 text-gray-500 hover:border-primary-800 hover:text-primary-800 hover:bg-primary-50 transition-all"
          >
            <Camera size={24} />
            <span className="text-sm font-medium">Tomar foto</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={processing}
            className="flex flex-col items-center justify-center gap-2 h-28 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 text-gray-500 hover:border-primary-800 hover:text-primary-800 hover:bg-primary-50 transition-all"
          >
            <Upload size={24} />
            <span className="text-sm font-medium">Subir imagen</span>
          </button>
        </div>
      )}

      {processing && (
        <p className="text-center text-sm text-gray-500 animate-pulse">Procesando imagen...</p>
      )}

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  )
}
