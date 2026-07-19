"use client";

import { useCallback, useState } from "react";
import { get, post, patch, del } from "@/lib/api";

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(
    async (fn: () => Promise<T>): Promise<T | null> => {
      setState({ data: null, loading: true, error: null });
      try {
        const data = await fn();
        setState({ data, loading: false, error: null });
        return data;
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "An error occurred";
        setState({ data: null, loading: false, error: message });
        return null;
      }
    },
    []
  );

  const fetchGet = useCallback(
    (url: string, params?: Record<string, unknown>) =>
      execute(() => get<T>(url, params)),
    [execute]
  );

  const fetchPost = useCallback(
    (url: string, data?: unknown) => execute(() => post<T>(url, data)),
    [execute]
  );

  const fetchPatch = useCallback(
    (url: string, data?: unknown) => execute(() => patch<T>(url, data)),
    [execute]
  );

  const fetchDelete = useCallback(
    (url: string) => execute(() => del<T>(url)),
    [execute]
  );

  return { ...state, fetchGet, fetchPost, fetchPatch, fetchDelete };
}
