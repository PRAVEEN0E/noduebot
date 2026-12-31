// Centralized API configuration — every frontend request goes through here.
// Override with VITE_API_URL (see apps/web/.env.example). No hardcoded
// localhost URLs anywhere else in the app.
export const API_BASE: string = import.meta.env.VITE_API_URL ?? ''

export function apiUrl(path: string): string {
  // Idempotent: already-absolute URLs (or a URL that was passed through
  // apiUrl before) are returned unchanged.
  if (/^https?:\/\//.test(path)) return path
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
}

/**
 * Fetch against the API with credentials (httpOnly session cookie) and
 * JSON defaults. Never attaches an Authorization header — the JWT lives
 * only in the httpOnly cookie and is invisible to JavaScript.
 */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers)
  if (init?.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: 'include',
  })
}
