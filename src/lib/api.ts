/**
 * Small wrapper around fetch for the Express API in server/. In development
 * Vite forwards /api to http://localhost:3001 (see vite.config.js).
 */

const TOKEN_KEY = "ngsf-session";

export type ApiResult<T> = {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  fieldErrors?: Record<string, string>;
};

/** The sign-in token for this browser tab, kept so a refresh stays logged in. */
export function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function writeToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Private browsing can block storage; the session then lasts until refresh.
  }
}

export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  const token = readToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (response.ok) return { ok: true, status: response.status, data: data as T };
    return {
      ok: false,
      status: response.status,
      data: null,
      error: data?.error ?? (data?.fieldErrors ? undefined : "Something went wrong. Try again."),
      fieldErrors: data?.fieldErrors,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Cannot reach the server. Is it running? (cd server && npm start)",
    };
  }
}
