import { useState } from 'react'
import { useRouter } from 'next/router'
import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import { CheckoutForm } from '@/components/checkout/CheckoutForm'
import { getCourseBySlug, formatPriceBRL, COURSES } from '@/lib/courses'
import Link from 'next/link'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export default function Checkout() {
  const router = useRouter()
  const slug =
    typeof router.query.course === 'string' ? router.query.course : COURSES[0].slug
  const course = getCourseBySlug(slug) ?? COURSES[0]

  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', email: '' })
  const [step, setStep] = useState<'form' | 'payment' | 'success'>('form')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleContinue() {
    if (!form.name || !form.email) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          course: course.slug,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Erro ao iniciar pagamento')
        return
      }
      setClientSecret(data.clientSecret)
      setStep('payment')
    } catch {
      setError('Falha de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ef-page-auth">
      <div className="ef-checkout-wrap">
        <div className="ef-anim ef-mb-24">
          <Link href="/" className="ef-back-link">
            ← Voltar
          </Link>
        </div>

        <div className="ef-card ef-anim ef-anim-d1 ef-card-elevated">
          <div className="ef-checkout-summary">
            <span className="ef-pill">Acesso imediato</span>
            <h1 className="ef-checkout-title">{course.name}</h1>
            <div className="ef-checkout-price-row">
              <span className="ef-price-lg">{formatPriceBRL(course.priceCents)}</span>
              <span className="ef-text-muted ef-text-sm">
                Acesso vitalício · Certificado incluso
              </span>
            </div>
          </div>

          {step !== 'success' && (
            <p className="ef-eyebrow-muted ef-mb-20">
              {step === 'form' ? 'Suas informações' : 'Pagamento seguro'}
            </p>
          )}

          {step === 'form' && (
            <div className="ef-form-stack">
              <div>
                <label className="ef-label" htmlFor="co-name">Nome completo</label>
                <input
                  id="co-name"
                  className="ef-input"
                  placeholder="João Silva"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  autoComplete="name"
                />
              </div>
              <div>
                <label className="ef-label" htmlFor="co-email">E-mail</label>
                <input
                  id="co-email"
                  className="ef-input"
                  type="email"
                  placeholder="joao@email.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  autoComplete="email"
                />
              </div>
              {error && (
                <div className="ef-alert-error" role="alert">{error}</div>
              )}
              <button
                type="button"
                className="ef-btn ef-btn-primary ef-btn-full"
                onClick={handleContinue}
                disabled={!form.name || !form.email || loading}
              >
                {loading ? 'Aguarde...' : 'Continuar para pagamento →'}
              </button>
            </div>
          )}

          {step === 'success' && (
            <div className="ef-success-block">
              <div className="ef-success-icon">✓</div>
              <div>
                <h2 className="ef-success-title">Pagamento confirmado!</h2>
                <p className="ef-auth-subtitle">
                  Enviamos um e-mail para <strong>{form.email}</strong> com o link
                  para criar sua senha e acessar a plataforma.
                </p>
                <p className="ef-text-muted ef-text-sm ef-mt-12">
                  Não encontrou? Verifique a caixa de spam.
                </p>
              </div>
              <div className="ef-form-stack">
                <Link href="/login" className="ef-btn ef-btn-primary ef-btn-full">
                  Ir para o login
                </Link>
                <Link href="/aguardando" className="ef-btn ef-btn-ghost ef-btn-full">
                  Acompanhar liberação de acesso
                </Link>
              </div>
            </div>
          )}

          {step === 'payment' && clientSecret && (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: 'night',
                  variables: { colorPrimary: '#9333ea', borderRadius: '6px' },
                },
              }}
            >
              <CheckoutForm onSuccess={() => setStep('success')} />
            </Elements>
          )}
        </div>
      </div>
    </div>
  )
}
