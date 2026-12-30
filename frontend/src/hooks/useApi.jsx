/**
 * useApi.js — generic data-fetching hook for admin pages.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useApi("/admin/students");
 *
 * Options:
 *   transform(data) — shape the response before storing
 *   deps[]          — extra dependencies that re-trigger the fetch
 */
import { useState, useEffect, useCallback, useRef } from "react";
import api from "../services/api";

export function useApi(url, { transform, deps = [] } = {}) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const mountedRef = useRef(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res  = await api.get(url);
      const shaped = transform ? transform(res.data) : res.data;
      if (mountedRef.current) setData(shaped);
    } catch (err) {
      if (mountedRef.current) {
        const status = err?.response?.status;
        setError(
          status === 401 ? "Session expired. Please log in again." :
          status === 403 ? "You do not have permission to view this." :
          err?.response?.data?.message || "Failed to load data. Is the backend running?"
        );
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, ...deps]);

  useEffect(() => {
    mountedRef.current = true;
    fetch();
    return () => { mountedRef.current = false; };
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

/** Inline spinner for use inside pages */
export function LoadingRows({ cols = 5, rows = 4 }) {
  return Array.from({ length: rows }).map((_, i) => (
    <tr key={i}>
      {Array.from({ length: cols }).map((_, j) => (
        <td key={j} className="px-4 py-3">
          <div className="h-3 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.07)", width: j === 0 ? "80%" : "60%" }} />
        </td>
      ))}
    </tr>
  ));
}

/** Inline error banner */
export function ApiError({ message, onRetry }) {
  return (
    <div className="p-4 rounded-[14px] border flex items-center justify-between gap-4"
      style={{ background: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.3)", color: "var(--error)" }}>
      <span className="text-sm">{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="text-xs px-3 py-1.5 rounded-lg border shrink-0"
          style={{ borderColor: "rgba(248,113,113,0.4)", color: "var(--error)" }}>
          Retry
        </button>
      )}
    </div>
  );
}
