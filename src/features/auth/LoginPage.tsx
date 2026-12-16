import { useState, type FormEvent } from 'react'
import { CalendarDays, CheckCircle2, LoaderCircle } from 'lucide-react'
import { sendMagicLink } from '../../services/authService'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await sendMagicLink(email.trim(), window.location.origin)
      setEmailSent(true)
    } catch (signInError: unknown) {
      setError(signInError instanceof Error ? signInError.message : 'Không thể gửi liên kết đăng nhập.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="brand-mark"><CalendarDays size={23} /></div>
        <h1>Đăng nhập</h1>
        {emailSent ? (
          <div className="auth-success">
            <CheckCircle2 size={21} />
            <div><strong>Đã gửi liên kết đăng nhập</strong><span>Kiểm tra hộp thư {email}.</span></div>
          </div>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)} className="auth-form">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              placeholder="ban@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button className="button button-primary full-width" type="submit" disabled={busy}>
              {busy && <LoaderCircle className="spin" size={17} />}
              Gửi liên kết đăng nhập
            </button>
          </form>
        )}
        {error && <p className="inline-error">{error}</p>}
      </div>
    </main>
  )
}
