// [NOMO-DECISION] Spec 03.1: centralised data-access layer.
// Every server call in the frontend goes through these functions.
// Components and hooks never call fetch() directly.
//
// [NOMO-CHANGEPOINT] Phase 13: add auth headers (Bearer token / cookie) here.
// [NOMO-OFFLINE]     Phase 11: intercept writes and queue them when offline.

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

/** Throws a descriptive Error if the response is not 2xx. */
async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) return res.json() as Promise<T>;
  const body = await res.json().catch(() => ({})) as { error?: { message?: string } };
  throw new Error(body?.error?.message ?? `HTTP ${res.status} ${res.statusText}`);
}

export function apiGet<T>(path: string): Promise<T> {
  return fetch(`${API_BASE}${path}`).then(handleResponse<T>);
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(handleResponse<T>);
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return fetch(`${API_BASE}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(handleResponse<T>);
}

export function apiDelete(path: string): Promise<void> {
  return fetch(`${API_BASE}${path}`, { method: 'DELETE' }).then(r => {
    if (!r.ok) return handleResponse(r);
  });
}
