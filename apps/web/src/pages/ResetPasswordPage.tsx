import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../lib/api'

export default function ResetPasswordPage() {
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get('token'))
  const [value, setValue] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    try {
      const res = await apiFetch(token ? '/api/auth/reset' : '/api/auth/reset-request', {
        method: 'POST', body: JSON.stringify(token ? { token, newPassword: value } : { identifier: value }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Password recovery failed')
      setMessage(data.message)
      setDone(true)
      if (token) history.replaceState(null, '', location.pathname)
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Password recovery failed') }
    finally { setBusy(false) }
  }
  return <main style={{ maxWidth: 420, margin: '80px auto', padding: 24 }}>
    <h1>{token ? 'Set a new password' : 'Recover your account'}</h1>
    {!done && <form onSubmit={submit}>
      <label>{token ? 'New password (at least 8 characters)' : 'Email or register number'}
        <input required minLength={token ? 8 : 1} maxLength={200} type={token ? 'password' : 'text'}
          autoComplete={token ? 'new-password' : 'username'} value={value} onChange={e => setValue(e.target.value)} />
      </label>
      <button disabled={busy}>{busy ? 'Please wait…' : token ? 'Update password' : 'Request reset link'}</button>
    </form>}
    {message && <p role="status">{message}</p>}
    <Link to="/login">Back to sign in</Link>
  </main>
}
