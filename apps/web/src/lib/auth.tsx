import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import { apiFetch } from './api'
import { useQueryClient } from '@tanstack/react-query'

export interface AuthUser {
  id: string
  name: string
  email: string
  registerNumber: string | null
  department: string | null
  role: string
}

interface LoginResponse {
  student: AuthUser
}

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  login: (identifier: string, password: string) => Promise<AuthUser>
  logout: () => Promise<void>
  authFetch: (url: string, init?: RequestInit) => Promise<Response>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const CACHED_USER_KEY = 'nodue_cached_user'

function getInitialUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(CACHED_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * Authentication via httpOnly session cookie, validated before showing student data.
 *
 * The JWT is NEVER stored in localStorage/sessionStorage — the server
 * sets an httpOnly cookie at login and reads it back on every request,
 * so the token is invisible to JavaScript.
 * Only the non-sensitive public user profile is kept locally to avoid
 * blank screen waterfalls during page refresh.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AuthUser | null>(getInitialUser)
  const [isLoading, setIsLoading] = useState(() => getInitialUser() !== null)

  // On mount, validate the session cookie against /api/auth/me in background.
  useEffect(() => {
    // Login and logout update the public profile and cookie together. If no
    // profile is present, avoid an expected 401 on the public login screen.
    if (!getInitialUser()) return
    let cancelled = false
    apiFetch('/api/auth/me')
      .then(async (res) => {
        if (cancelled) return
        if (!res.ok) {
          setUser(null)
          localStorage.removeItem(CACHED_USER_KEY)
          return
        }
        const me = (await res.json()) as AuthUser
        setUser(me)
        localStorage.setItem(CACHED_USER_KEY, JSON.stringify(me))
      })
      .catch(() => {
        if (!cancelled && !getInitialUser()) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (identifier: string, password: string): Promise<AuthUser> => {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    })
    const data = (await res.json().catch(() => ({}))) as Partial<LoginResponse> & { error?: string }
    if (!res.ok) {
      throw new Error(data.error || 'Login failed')
    }
    if (!data.student) throw new Error('Login failed')
    await queryClient.cancelQueries()
    queryClient.clear()
    setUser(data.student)
    localStorage.setItem(CACHED_USER_KEY, JSON.stringify(data.student))
    return data.student
  }, [queryClient])

  const logout = useCallback(async (): Promise<void> => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // Server unreachable — clear the client state anyway.
    }
    setUser(null)
    await queryClient.cancelQueries()
    queryClient.clear()
    localStorage.removeItem(CACHED_USER_KEY)
  }, [queryClient])

  const authFetch = useCallback(
    async (url: string, init?: RequestInit): Promise<Response> => {
      const res = await apiFetch(url, init)
      if (res.status === 401) {
        setUser(null)
        localStorage.removeItem(CACHED_USER_KEY)
        queryClient.clear()
      }
      return res
    },
    [queryClient],
  )

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, authFetch }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
