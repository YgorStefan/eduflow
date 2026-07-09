import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase-client'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function Aguardando() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState('')

  useEffect(() => {
    let unsubDoc: (() => void) | null = null

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      unsubDoc?.()
      unsubDoc = null

      if (!user) {
        router.replace('/login')
        return
      }

      setEmail(user.email ?? '')
      setReady(true)

      unsubDoc = onSnapshot(doc(db, 'users', user.uid), (snap) => {
        const data = snap.data()
        if (data?.access_enabled) {
          router.replace(data.role === 'admin' ? '/admin' : '/portal')
        }
      })
    })

    return () => {
      unsubAuth()
      unsubDoc?.()
    }
  }, [router])

  const steps = [
    { label: 'Conta autenticada', done: true, active: false },
    { label: 'Aguardando liberação', done: false, active: true },
    { label: 'Acesso ao portal', done: false, active: false },
  ]

  if (!ready) return null

  return (
    <div className="ef-page-auth ef-aguardando">
      <div className="ef-spinner-wrap" aria-hidden>
        <div className="ef-spinner-ring" />
        <div className="ef-spinner-spin" />
        <div className="ef-spinner-core">⚡</div>
      </div>

      <div className="ef-anim ef-text-center ef-max-360">
        <h1 className="ef-auth-title">Acesso pendente</h1>
        <p className="ef-auth-subtitle">
          Sua conta{email ? ` (${email})` : ''} ainda não tem acesso liberado.
          Assim que o pagamento for confirmado, você será redirecionado automaticamente.
        </p>
      </div>

      <div className="ef-card ef-anim ef-anim-d1 ef-max-340">
        {steps.map((step, i) => (
          <div
            key={i}
            className={`ef-step-row ${i < steps.length - 1 ? 'ef-step-row-border' : ''}`}
          >
            <div
              className={`ef-step-dot ${
                step.done ? 'ef-step-done' : step.active ? 'ef-step-active' : 'ef-step-idle'
              }`}
            >
              {step.done ? '✓' : step.active ? '◉' : '○'}
            </div>
            <span
              className={`ef-step-label ${
                step.done || step.active ? 'ef-step-label-on' : ''
              }`}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>

      <div className="ef-aguardando-actions">
        <Link href="/portal" className="ef-btn ef-btn-ghost">
          Já tenho acesso — tentar portal
        </Link>
        <button type="button" className="ef-btn ef-btn-ghost" onClick={() => signOut(auth)}>
          Sair
        </button>
      </div>
    </div>
  )
}
