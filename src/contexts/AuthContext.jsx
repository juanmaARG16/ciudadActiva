import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AuthContext = createContext({});

const API_BASE_URL =
  "https://f3yiag8l79.execute-api.sa-east-1.amazonaws.com/ciudad";
const STORAGE_TOKEN_KEY = "ciudadactiva_auth_token";
const STORAGE_PROFILE_KEY = "ciudadactiva_auth_profile";

function parseBackendError(data, fallbackMessage) {
  if (!data) return fallbackMessage;
  if (Array.isArray(data.Errors) && data.Errors.length > 0) {
    const firstError = data.Errors[0];
    if (typeof firstError === "string") return firstError;
    if (firstError?.message) return firstError.message;
  }
  return fallbackMessage;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
    const savedProfileRaw = localStorage.getItem(STORAGE_PROFILE_KEY);

    if (savedToken && savedProfileRaw) {
      try {
        const savedProfile = JSON.parse(savedProfileRaw);
        setToken(savedToken);
        setProfile(savedProfile);
        setUser({ id: savedProfile.id, email: savedProfile.email });
      } catch (err) {
        console.error("Error restaurando sesion local:", err);
        localStorage.removeItem(STORAGE_TOKEN_KEY);
        localStorage.removeItem(STORAGE_PROFILE_KEY);
      }
    }

    setLoading(false);
  }, []);

  async function fetchProfile(userId) {
    if (!profile || !userId || profile.id !== userId) {
      return null;
    }
    return profile;
  }

  async function signUp({
    email,
    password,
    fullName,
    city,
    province,
  }) {
    try {
      const response = await axios.post(`${API_BASE_URL}/user_register`, {
        full_name: fullName,
        email,
        password,
        city,
        province: province || "Buenos Aires",
        role: "citizen",
        avatar_url: null,
      });

      const { data } = response;
      if (data?.ErrorCode !== 0) {
        throw new Error(
          parseBackendError(data, "No se pudo registrar el usuario"),
        );
      }

      return data;
    } catch (err) {
      const backendMessage = err.response?.data
        ? parseBackendError(err.response.data, "Error al crear la cuenta")
        : err.message;
      throw new Error(backendMessage || "Error al crear la cuenta");
    }
  }

  async function signIn({ email, password }) {
    try {
      const response = await axios.post(`${API_BASE_URL}/user_auth`, {
        email,
        password,
      });
      const { data } = response;

      if (data?.ErrorCode !== 0) {
        throw new Error(
          parseBackendError(data, "Email o contrasena incorrectos"),
        );
      }

      const authToken = data?.Token;
      const authProfile = data?.Usuario;

      if (!authToken || !authProfile?.id) {
        throw new Error("La API no devolvio token o perfil validos");
      }

      setToken(authToken);
      setProfile(authProfile);
      setUser({ id: authProfile.id, email: authProfile.email });

      localStorage.setItem(STORAGE_TOKEN_KEY, authToken);
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(authProfile));

      return data;
    } catch (err) {
      const backendMessage = err.response?.data
        ? parseBackendError(err.response.data, "Error al iniciar sesion")
        : err.message;
      throw new Error(backendMessage || "Error al iniciar sesion");
    }
  }

  async function signOut() {
    setToken(null);
    setUser(null);
    setProfile(null);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_PROFILE_KEY);
  }

  async function updateProfile(updates) {
    if (!profile) throw new Error("No hay sesion activa");

    const mergedProfile = {
      ...profile,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    setProfile(mergedProfile);
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(mergedProfile));
    return mergedProfile;
  }

  const isOfficial = profile?.role === "official" || profile?.role === "admin";
  const isAdmin = profile?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        signUp,
        signIn,
        signOut,
        updateProfile,
        fetchProfile,
        isOfficial,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
