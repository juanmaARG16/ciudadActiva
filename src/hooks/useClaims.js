import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

const API_BASE_URL =
  "https://f3yiag8l79.execute-api.sa-east-1.amazonaws.com/ciudad";

function parseBackendError(data, fallbackMessage) {
  if (!data) return fallbackMessage;
  if (Array.isArray(data.Errors) && data.Errors.length > 0) {
    const firstError = data.Errors[0];
    if (typeof firstError === "string") return firstError;
    if (firstError?.message) return firstError.message;
  }
  return fallbackMessage;
}

function buildListPayload(filters = {}) {
  const payload = {};
  if (filters.userId) payload.user_id = filters.userId;
  if (filters.city) payload.city = filters.city;
  if (filters.category) payload.category = filters.category;
  if (filters.status) payload.status = filters.status;
  if (filters.limit) payload.limit = filters.limit;
  return payload;
}

export function useClaims(filters = {}) {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(0);

  const fetchClaims = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = buildListPayload(filters);
      const response = await axios.post(
        `${API_BASE_URL}/get_all_requests`,
        payload,
      );
      const result = response?.data;

      if (result?.ErrorCode !== 0) {
        throw new Error(
          parseBackendError(result, "No se pudieron cargar los reclamos"),
        );
      }

      const rows = Array.isArray(result?.Data) ? result.Data : [];
      const orderedRows = [...rows].sort((a, b) => {
        const aTime = new Date(a?.created_at || 0).getTime();
        const bTime = new Date(b?.created_at || 0).getTime();
        return bTime - aTime;
      });

      setClaims(orderedRows);
      setTotal(orderedRows.length);
    } catch (err) {
      const backendMessage = err.response?.data
        ? parseBackendError(err.response.data, "Error al cargar reclamos")
        : err.message;
      setError(backendMessage || "Error al cargar reclamos");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetchClaims();
  }, [fetchClaims]);

  return { claims, loading, error, total, refetch: fetchClaims };
}

export function useClaimDetail(id) {
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const fetchClaim = useCallback(async () => {
    if (!id) return;
    if (!user?.id) {
      setError("Necesitas una sesion activa para consultar el detalle");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/get_requests_by_id`, {
        id,
        user_id: user.id,
      });

      const result = response?.data;
      if (result?.ErrorCode !== 0) {
        throw new Error(parseBackendError(result, "No se pudo cargar el reclamo"));
      }

      const rows = Array.isArray(result?.Data) ? result.Data : [];
      setClaim(rows[0] || null);
    } catch (err) {
      const backendMessage = err.response?.data
        ? parseBackendError(err.response.data, "Error al cargar el reclamo")
        : err.message;
      setError(backendMessage || "Error al cargar el reclamo");
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    fetchClaim();
  }, [fetchClaim]);

  return { claim, loading, error, refetch: fetchClaim };
}
