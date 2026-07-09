import { useState, FormEvent } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase-client'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password)
      const snap = await getDoc(doc(db, 'users', user.uid))
      const data = snap.data()

      if (!data?.access_enabled) {
        router.push('/aguardando')
        return
      }

      const role = data?.role ?? 'student'
      router.push(role === 'admin' ? '/admin' : '/portal')
    } catch {
      setError('Email ou senha incorretos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ef-page-auth">
      <div className="ef-auth-wrap">
        <div className="ef-anim ef-mb-24">
          <Link href="/" className="ef-back-link">
            ← Página inicial
          </Link>
        </div>

        <div className="ef-anim ef-anim-d1 ef-auth-brand">
          <div className="ef-brand-mark">⚡</div>
          <h1 className="ef-auth-title">EduFlow Pro</h1>
          <p className="ef-auth-subtitle">Acesse sua conta para continuar</p>
        </div>

        <div className="ef-card ef-anim ef-anim-d1 ef-card-elevated">
          <form onSubmit={handleSubmit} className="ef-form-stack">
            <div>
              <label className="ef-label" htmlFor="login-email">E-mail</label>
              <input
                id="login-email"
                className="ef-input"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
            <div>
              <label className="ef-label" htmlFor="login-password">Senha</label>
              <input
                id="login-password"
                className="ef-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="ef-alert-error" role="alert">{error}</div>
            )}

            <button
              type="submit"
              className="ef-btn ef-btn-primary ef-btn-full"
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar na plataforma'}
            </button>
          </form>

          <p className="ef-form-footer-link">
            <Link href="/forgot-password">Esqueci minha senha</Link>
          </p>

          <div className="ef-divider" />

          <p className="ef-muted-center">
            Ainda não é aluno?{' '}
            <Link href="/">Matricule-se agora</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
