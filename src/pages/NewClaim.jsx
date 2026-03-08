import { useState, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { convertFileToBase64 } from "../helpers/utils";
import CameraCapture from "../components/CameraCapture";
import { CATEGORIES } from "../components/CategoryIcon";
import toast from "react-hot-toast";
import {
  MapPin,
  Navigation,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

const MapView = lazy(() => import("../components/MapView"));
const API_BASE_URL =
  "https://f3yiag8l79.execute-api.sa-east-1.amazonaws.com/ciudad";

const STEPS = ["Descripción", "Foto", "Ubicación", "Confirmación"];

export default function NewClaim() {
  const navigate = useNavigate();
  const { user, profile, token } = useAuth();
  const {
    position,
    error: geoError,
    loading: geoLoading,
    getLocation,
  } = useGeolocation();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [claimId, setClaimId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    imageFile: null,
    imageUrl: "",
    address: "",
    latitude: null,
    longitude: null,
  });
  const [errors, setErrors] = useState({});

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: null }));
  }

  function validateStep(s) {
    const errs = {};
    if (s === 0) {
      if (!form.title.trim()) errs.title = "El título es requerido";
      if (!form.description.trim())
        errs.description = "La descripción es requerida";
      if (!form.category) errs.category = "Seleccioná una categoría";
    }
    return errs;
  }

  function nextStep() {
    const errs = validateStep(step);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function prevStep() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function handleGPS() {
    getLocation();
  }

  // Update coordinates when geolocation comes in
  if (position && !form.latitude) {
    set("latitude", position.latitude);
    set("longitude", position.longitude);
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      let imageUrl = form.imageUrl;

      // Convert image to base64 if exists
      if (form.imageFile) {
        imageUrl = await convertFileToBase64(form.imageFile);
      }
      const payload = {
        user_id: user.id,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        status: "pendiente",
        city: profile.city,
        province: profile.province || "Buenos Aires",
        address: form.address || null,
        latitude: form.latitude || null,
        longitude: form.longitude || null,
        archivo: imageUrl || null,
        archivo_tipo: form.imageFile ? form.imageFile.type : null,
        votes: 0,
      };
      console.log("Imagen convertida a base64:", payload, form.imageFile);

      
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      const response = await axios.post(
        `${API_BASE_URL}/new_request`,
        payload,
        {
          headers,
        },
      );

      const result = response?.data;
      if (result?.ErrorCode !== 0) {
        const firstError = Array.isArray(result?.Errors)
          ? result.Errors[0]
          : null;
        const message =
          typeof firstError === "string"
            ? firstError
            : firstError?.message || "No se pudo publicar el reclamo";
        throw new Error(message);
      }

      setClaimId(result?.Data?.id || null);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      toast.error(
        err?.message || "Error al publicar el reclamo. Intenta de nuevo.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Success screen
  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-12 pb-24 text-center">
        <div className="animate-bounce-in">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <h2 className="font-display font-bold text-2xl text-gray-900 mb-2">
            ¡Reclamo publicado!
          </h2>
          <p className="text-gray-500 mb-8">
            Tu reclamo fue registrado exitosamente. Lo podés seguir desde el
            mapa.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate(`/reclamo/${claimId}`)}
              className="px-6 py-3 bg-primary-800 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
            >
              Ver mi reclamo
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              Ver en el mapa
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-4 pb-28 sm:pb-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => (step > 0 ? prevStep() : navigate(-1))}
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="font-display font-bold text-lg text-gray-900">
            Nuevo reclamo
          </h1>
          <p className="text-xs text-gray-500">
            {STEPS[step]} · Paso {step + 1} de {STEPS.length}
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex gap-1.5 mb-6">
        {STEPS.map((s, i) => (
          <div
            key={s}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i <= step ? "bg-primary-800" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {/* Step 0: Description */}
      {step === 0 && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <label
              className="block text-sm font-semibold text-gray-800 mb-1.5"
              htmlFor="title"
            >
              Título del reclamo *
            </label>
            <input
              id="title"
              type="text"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              maxLength={100}
              className={`w-full px-4 py-3 rounded-xl border text-gray-900 placeholder-gray-400 text-sm ${
                errors.title
                  ? "border-red-400 bg-red-50"
                  : "border-gray-200 bg-gray-50"
              }`}
              placeholder="Ej: Bache peligroso en Calle San Martín"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title}</p>
            )}
          </div>

          <div>
            <label
              className="block text-sm font-semibold text-gray-800 mb-1.5"
              htmlFor="description"
            >
              Descripción *
            </label>
            <textarea
              id="description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={4}
              maxLength={500}
              className={`w-full px-4 py-3 rounded-xl border text-gray-900 placeholder-gray-400 text-sm resize-none ${
                errors.description
                  ? "border-red-400 bg-red-50"
                  : "border-gray-200 bg-gray-50"
              }`}
              placeholder="Describí el problema con el mayor detalle posible..."
            />
            <p className="text-right text-xs text-gray-400 mt-0.5">
              {form.description.length}/500
            </p>
            {errors.description && (
              <p className="mt-0.5 text-xs text-red-600">
                {errors.description}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Categoría *
            </label>
            {errors.category && (
              <p className="mb-2 text-xs text-red-600">{errors.category}</p>
            )}
            <div className="grid grid-cols-4 gap-2">
              {Object.entries(CATEGORIES).map(([key, cat]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => set("category", key)}
                  className={`category-btn flex flex-col items-center gap-1 py-3 px-2 rounded-xl border text-center transition-all ${
                    form.category === key
                      ? "border-primary-800 bg-primary-50 shadow-sm"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <span className="text-xl">{cat.emoji}</span>
                  <span
                    className={`text-xs font-medium leading-tight ${
                      form.category === key
                        ? "text-primary-800"
                        : "text-gray-600"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-3 text-sm text-blue-700 flex items-center gap-2">
            <MapPin size={14} className="shrink-0" />
            Reclamo para:{" "}
            <strong>
              {profile?.city}, {profile?.province}
            </strong>
          </div>
        </div>
      )}

      {/* Step 1: Photo */}
      {step === 1 && (
        <div className="animate-fade-in">
          <p className="text-sm text-gray-600 mb-4">
            Agregá una foto del problema para que sea más fácil identificarlo.
          </p>
          <CameraCapture onCapture={(file) => set("imageFile", file)} />
          {!form.imageFile && (
            <p className="text-xs text-gray-400 text-center mt-3">
              La foto es opcional pero ayuda mucho
            </p>
          )}
        </div>
      )}

      {/* Step 2: Location */}
      {step === 2 && (
        <div className="space-y-4 animate-fade-in">
          <button
            type="button"
            onClick={handleGPS}
            disabled={geoLoading}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all ${
              form.latitude
                ? "bg-green-500 text-white"
                : "bg-primary-800 text-white hover:bg-primary-700"
            } disabled:opacity-50`}
          >
            {geoLoading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Navigation size={16} />
            )}
            {form.latitude
              ? "✓ Ubicación obtenida"
              : geoLoading
                ? "Obteniendo ubicación..."
                : "Usar mi ubicación GPS"}
          </button>

          {geoError && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
              {geoError}
            </p>
          )}

          <div>
            <label
              className="block text-sm font-semibold text-gray-800 mb-1.5"
              htmlFor="address"
            >
              Dirección (opcional)
            </label>
            <input
              id="address"
              type="text"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400"
              placeholder="Ej: Calle Francia 1500"
            />
          </div>

          {form.latitude && form.longitude && (
            <div>
              <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                <MapPin size={12} />
                Podés arrastrar el marcador para ajustar la posición
              </p>
              <Suspense
                fallback={
                  <div className="h-48 bg-gray-100 rounded-2xl skeleton" />
                }
              >
                <MapView
                  claims={[
                    {
                      id: "preview",
                      latitude: form.latitude,
                      longitude: form.longitude,
                      status: "pendiente",
                      title: "Tu ubicación",
                      category: form.category,
                    },
                  ]}
                  center={[form.latitude, form.longitude]}
                  zoom={16}
                  height="200px"
                />
              </Suspense>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Confirmation */}
      {step === 3 && (
        <div className="space-y-4 animate-fade-in">
          <h3 className="font-semibold text-gray-900 mb-3">
            Revisá tu reclamo
          </h3>

          {form.imageFile && (
            <img
              src={URL.createObjectURL(form.imageFile)}
              alt="Foto del reclamo"
              className="w-full h-48 object-cover rounded-2xl"
            />
          )}

          <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50">
            {[
              { label: "Título", value: form.title },
              { label: "Categoría", value: CATEGORIES[form.category]?.label },
              {
                label: "Ciudad",
                value: `${profile?.city}, ${profile?.province}`,
              },
              form.address && { label: "Dirección", value: form.address },
              form.latitude && {
                label: "Coordenadas",
                value: `${form.latitude.toFixed(4)}, ${form.longitude.toFixed(4)}`,
              },
            ]
              .filter(Boolean)
              .map(({ label, value }) => (
                <div key={label} className="flex items-start gap-3 px-4 py-3">
                  <span className="text-xs font-medium text-gray-400 w-20 shrink-0 pt-0.5">
                    {label}
                  </span>
                  <span className="text-sm text-gray-800 font-medium">
                    {value}
                  </span>
                </div>
              ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 px-4 py-3">
            <span className="text-xs font-medium text-gray-400 block mb-1">
              Descripción
            </span>
            <p className="text-sm text-gray-800">{form.description}</p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full bg-accent-500 hover:bg-accent-600 text-white py-4 rounded-2xl font-bold text-base transition-colors disabled:opacity-50 shadow-lg shadow-accent-500/25"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Publicando...
              </span>
            ) : (
              "🚀 Publicar reclamo"
            )}
          </button>
        </div>
      )}

      {/* Nav buttons */}
      {step < 3 && (
        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <button
              onClick={prevStep}
              className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              Atrás
            </button>
          )}
          <button
            onClick={nextStep}
            className="flex-1 bg-primary-800 text-white py-3 rounded-xl font-semibold text-sm hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
          >
            {step === 2 && !form.latitude
              ? "Continuar sin ubicación"
              : "Continuar"}
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
