import { useState, FormEvent } from 'react'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '@/lib/firebase-client'
import Link from 'next/link'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await sendPasswordResetEmail(auth, email.trim())
      setSent(true)
    } catch {
      setError('Não foi possível enviar o e-mail. Verifique o endereço e tente de novo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ef-page-auth">
      <div className="ef-auth-wrap">
        <div className="ef-anim ef-mb-24">
          <Link href="/login" className="ef-back-link">
            ← Voltar ao login
          </Link>
        </div>

        <div className="ef-anim ef-anim-d1 ef-auth-brand">
          <div className="ef-brand-mark">⚡</div>
          <h1 className="ef-auth-title">Recuperar senha</h1>
          <p className="ef-auth-subtitle">
            Enviaremos um link para redefinir sua senha
          </p>
        </div>

        <div className="ef-card ef-anim ef-anim-d1 ef-card-elevated">
          {sent ? (
            <div className="ef-success-block">
              <p>
                Se existir uma conta com <strong>{email}</strong>, você receberá
                um e-mail com o link de redefinição.
              </p>
              <Link href="/login" className="ef-btn ef-btn-primary ef-btn-full">
                Voltar ao login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="ef-form-stack">
              <div>
                <label className="ef-label" htmlFor="forgot-email">E-mail</label>
                <input
                  id="forgot-email"
                  className="ef-input"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              {error && (
                <div className="ef-alert-error" role="alert">{error}</div>
              )}

              <button
                type="submit"
                className="ef-btn ef-btn-primary ef-btn-full"
                disabled={loading || !email}
              >
                {loading ? 'Enviando...' : 'Enviar link de recuperação'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
