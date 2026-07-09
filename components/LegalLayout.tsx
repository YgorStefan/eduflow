import Link from 'next/link'
import type { ReactNode } from 'react'

export function LegalLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ef-page-app">
      <nav className="ef-nav">
        <div className="ef-nav-inner">
          <Link href="/" className="ef-nav-brand ef-nav-brand-link">
            <span>⚡</span>
            <span>EduFlow Pro</span>
          </Link>
        </div>
      </nav>
      <main className="ef-legal-main">
        <h1 className="ef-page-title ef-mb-24">{title}</h1>
        <div className="ef-legal-body">{children}</div>
        <p className="ef-mt-36">
          <Link href="/">← Voltar à página inicial</Link>
        </p>
      </main>
    </div>
  )
}
