import Link from 'next/link'
import { COURSES, formatPriceBRL } from '@/lib/courses'

const BENEFITS = [
  { icon: '🎯', title: 'Método comprovado', desc: 'Estratégias usadas por quem já alcançou resultados reais.' },
  { icon: '⚡', title: 'Acesso imediato', desc: 'Todo o conteúdo liberado na hora do pagamento.' },
  { icon: '♾️', title: 'Acesso vitalício', desc: 'Assista quando quiser, quantas vezes precisar.' },
  { icon: '🏆', title: 'Certificado de conclusão', desc: 'Reconhecido ao finalizar todos os módulos.' },
  { icon: '💬', title: 'Suporte incluso', desc: 'Tire dúvidas com a equipe durante toda a mentoria.' },
  { icon: '📈', title: 'Conteúdo prático', desc: 'Do fundamento à execução — direto ao ponto.' },
]

export default function Home() {
  const featured = COURSES[0]

  return (
    <div className="ef-landing">
      <div className="ef-landing-inner">
        <header className="ef-landing-header ef-anim">
          <div className="ef-nav-brand">
            <span>⚡</span>
            <span>EduFlow Pro</span>
          </div>
          <Link href="/login" className="ef-btn ef-btn-ghost ef-btn-sm">
            Entrar
          </Link>
        </header>

        <div className="ef-landing-grid">
          <div className="ef-anim">
            <div className="ef-live-badge">
              <span className="ef-dot-pulse ef-dot-live" />
              <span className="ef-live-text">Turma aberta</span>
            </div>

            <h1 className="ef-hero-title">{featured.name}</h1>
            <p className="ef-hero-desc">{featured.description}</p>

            <div className="ef-benefits-grid">
              {BENEFITS.map((b) => (
                <div key={b.title} className="ef-benefit-item">
                  <span className="ef-benefit-icon">{b.icon}</span>
                  <div>
                    <p className="ef-benefit-title">{b.title}</p>
                    <p className="ef-benefit-desc">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="ef-checkout-price-row">
              <span className="ef-price-xl">{formatPriceBRL(featured.priceCents)}</span>
              <span className="ef-text-muted">pagamento único</span>
            </div>
          </div>

          <div className="ef-card ef-anim ef-anim-d1 ef-card-elevated ef-cta-card">
            <p className="ef-eyebrow-muted ef-mb-12">O que está incluso:</p>
            {featured.includes.map((item, i) => (
              <div
                key={item}
                className={`ef-include-row ${i < featured.includes.length - 1 ? 'ef-include-border' : ''}`}
              >
                <span className="ef-check-ok">✓</span>
                <span className="ef-include-text">{item}</span>
              </div>
            ))}

            <div className="ef-mt-20">
              <div className="ef-checkout-price-row ef-mb-14">
                <span className="ef-price-lg">{formatPriceBRL(featured.priceCents)}</span>
                <span className="ef-text-muted ef-text-sm">pagamento único</span>
              </div>

              <Link
                href={`/checkout?course=${featured.slug}`}
                className="ef-btn ef-btn-primary ef-btn-full"
              >
                Matricular agora →
              </Link>

              <p className="ef-muted-center ef-mt-14">
                Já tem acesso? <Link href="/login">Entrar na plataforma</Link>
              </p>
            </div>
          </div>
        </div>

        <section className="ef-catalog-section ef-anim ef-anim-d2" id="cursos">
          <h2 className="ef-section-title">Catálogo de cursos</h2>
          <p className="ef-section-desc">Escolha o programa ideal para o seu momento.</p>
          <div className="ef-catalog-grid">
            {COURSES.map((c) => (
              <article key={c.slug} className="ef-card ef-catalog-card">
                <h3 className="ef-catalog-name">{c.name}</h3>
                <p className="ef-catalog-desc">{c.shortDescription}</p>
                <ul className="ef-catalog-includes">
                  {c.includes.slice(0, 3).map((inc) => (
                    <li key={inc}>{inc}</li>
                  ))}
                </ul>
                <div className="ef-catalog-footer">
                  <span className="ef-price-md">{formatPriceBRL(c.priceCents)}</span>
                  <Link href={`/checkout?course=${c.slug}`} className="ef-btn ef-btn-primary ef-btn-sm">
                    Matricular
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="ef-landing-footer">
          <div className="ef-footer-links">
            <Link href="/termos">Termos de uso</Link>
            <Link href="/privacidade">Privacidade</Link>
            <Link href="/reembolso">Reembolso</Link>
            <Link href="/login">Login</Link>
          </div>
          <p className="ef-text-muted ef-text-sm">© {new Date().getFullYear()} EduFlow Pro</p>
        </footer>
      </div>
    </div>
  )
}
