// [NOMO-DECISION] Spec 03.1: centralised data-access layer.
// Every server call in the frontend goes through these functions.
// Components and hooks never call fetch() directly.
//
// [NOMO-CHANGEPOINT] Phase 13: add auth headers (Bearer token / cookie) here.
// [NOMO-OFFLINE]     Phase 11: intercept writes and queue them when offline.

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

/**
 * Error thrown for every failed request.
 * status 0 = the server could not be reached at all.
 * fields   = per-field messages from the server ({ title: 'Please add a title.' }),
 *            so forms can show each message under its own input.
 */
export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

/** Throws an ApiError if the response is not 2xx. 204 (no content) resolves to undefined. */
async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;
  if (res.ok) return res.json() as Promise<T>;
  const body = await res.json().catch(() => ({})) as {
    error?: { message?: string; fields?: Record<string, string> };
  };
  throw new ApiError(
    body?.error?.message ?? `HTTP ${res.status} ${res.statusText}`,
    res.status,
    body?.error?.fields,
  );
}

function request<T>(path: string, init?: RequestInit): Promise<T> {
  return fetch(`${API_BASE}${path}`, init)
    .catch(() => {
      // [NOMO-OFFLINE] Phase 11: this is where "offline" is detected for writes.
      throw new ApiError("Can't reach the Nomo server. Check that it is running.", 0);
    })
    .then((res) => handleResponse<T>(res));
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path);
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, json('POST', body));
}

/** Sends raw bytes (a picture), not JSON. */
export function apiPostBlob<T>(path: string, blob: Blob): Promise<T> {
  return request<T>(path, { method: 'POST', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob });
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, json('PATCH', body));
}

export function apiDelete(path: string): Promise<void> {
  return request<void>(path, { method: 'DELETE' });
}
