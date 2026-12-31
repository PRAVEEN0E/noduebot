import { FormEvent, useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!identifier.trim() || !password) {
      setError('Enter your register number (or email) and password.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await login(identifier.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'var(--s1)',
    border: '1px solid var(--b1)',
    borderRadius: 'var(--r-lg)',
    padding: '11px 14px',
    fontFamily: 'var(--font-ui)',
    fontSize: 14,
    color: 'var(--t0)',
    outline: 'none',
    transition: 'border-color 150ms',
    boxSizing: 'border-box',
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--s0)',
        padding: 24,
      }}
    >
      <div
        style={{
          width: 380,
          maxWidth: '100%',
          background: 'var(--s2)',
          border: '1px solid var(--b1)',
          borderRadius: 'var(--r-lg)',
          padding: '32px 28px',
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
          <span style={{ fontFamily: 'var(--font-data)', fontSize: 11, fontWeight: 500, letterSpacing: '0.2em', color: 'var(--accent)' }}>
            ADVISOR
          </span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 400, color: 'var(--t0)', marginBottom: 4 }}>Student sign in</div>
        <div style={{ fontSize: 12, color: 'var(--t2)', marginBottom: 24 }}>
          Use your college register number (or email) and password
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--t1)' }}>Register number or email</label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. 2021CS001"
              autoComplete="username"
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--b1)')}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 11, fontWeight: 500, color: 'var(--t1)' }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--b1)')}
            />
          </div>

          {error && (
            <div
              style={{
                fontSize: 12,
                color: 'var(--red)',
                background: 'var(--red-bg)',
                border: '1px solid rgba(239,68,68,0.2)',
                padding: '9px 12px',
                borderRadius: 'var(--r)',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '11px 16px',
              background: 'var(--accent)',
              color: 'var(--s0)',
              border: 'none',
              borderRadius: 'var(--r-lg)',
              fontSize: 13,
              fontWeight: 600,
              cursor: submitting ? 'default' : 'pointer',
              opacity: submitting ? 0.6 : 1,
              fontFamily: 'var(--font-ui)',
            }}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link to="/reset-password">Forgot password?</Link>
      </div>
    </div>
  )
}
