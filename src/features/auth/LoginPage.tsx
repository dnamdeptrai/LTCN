import { useState, type FormEvent } from 'react'
import { CalendarDays, LoaderCircle } from 'lucide-react'
import { signInWithPassword } from '../../services/authService'
import { errorMessage } from '../../utils/errorMessage'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signInWithPassword(email.trim(), password)
    } catch (signInError: unknown) {
      setError(errorMessage(signInError, 'Không thể đăng nhập.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="brand-mark"><CalendarDays size={23} /></div>
        <h1>Đăng nhập</h1>
        <form onSubmit={(event) => void handleSubmit(event)} className="auth-form">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            required
            placeholder="ban@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="login-password">Mật khẩu</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button className="button button-primary full-width" type="submit" disabled={busy}>
            {busy && <LoaderCircle className="spin" size={17} />}
            Đăng nhập
          </button>
        </form>
        {error && <p className="inline-error">{error}</p>}
      </div>
    </main>
  )
}
