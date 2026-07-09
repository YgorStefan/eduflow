import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase-client'
import { CourseProgress } from '@/components/portal/CourseProgress'
import { withAuth } from '@/middleware/withAuth'
import { getCourseBySlug, COURSES } from '@/lib/courses'
import type { User } from 'firebase/auth'
import Link from 'next/link'

function PortalPage() {
  const [user, setUser] = useState<User | null>(null)
  const [studentName, setStudentName] = useState('')
  const [enrolled, setEnrolled] = useState<string[]>(['mentoria-eduflow'])

  useEffect(() => {
    let innerUnsub: (() => void) | null = null

    const outerUnsub = onAuthStateChanged(auth, async (u) => {
      innerUnsub?.()
      innerUnsub = null
      if (!u) return
      setUser(u)
      updateDoc(doc(db, 'users', u.uid), { last_login: serverTimestamp() }).catch(() => {})
      innerUnsub = onSnapshot(doc(db, 'users', u.uid), (snap) => {
        const data = snap.data()
        setStudentName(data?.name ?? '')
        const courses: string[] = data?.enrolled_courses ?? []
        // Fallback: alunos antigos sem enrolled_courses
        setEnrolled(courses.length > 0 ? courses : ['mentoria-eduflow'])
      })
    })

    return () => {
      outerUnsub()
      innerUnsub?.()
    }
  }, [])

  const discord = process.env.NEXT_PUBLIC_DISCORD_INVITE_URL
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL
  const supportWhatsapp = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP

  return (
    <div className="ef-page-app">
      <nav className="ef-nav">
        <div className="ef-nav-inner">
          <div className="ef-nav-brand">
            <span>⚡</span>
            <span>EduFlow Pro</span>
          </div>
          <button
            type="button"
            className="ef-btn ef-btn-ghost ef-btn-sm"
            onClick={() => signOut(auth)}
          >
            Sair
          </button>
        </div>
      </nav>

      <main className="ef-portal-main">
        <div className="ef-anim ef-mb-36">
          <p className="ef-eyebrow">Portal do Aluno</p>
          <h1 className="ef-page-title">Olá, {studentName || 'aluno'}</h1>
          <p className="ef-page-desc">Bem-vindo de volta. Continue de onde parou.</p>
        </div>

        <div className="ef-portal-links ef-anim ef-anim-d1 ef-mb-28">
          {discord && (
            <a href={discord} target="_blank" rel="noopener noreferrer" className="ef-chip-link">
              Comunidade Discord
            </a>
          )}
          {supportEmail && (
            <a href={`mailto:${supportEmail}`} className="ef-chip-link">
              Suporte por e-mail
            </a>
          )}
          {supportWhatsapp && (
            <a
              href={`https://wa.me/${supportWhatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ef-chip-link"
            >
              WhatsApp
            </a>
          )}
          {!discord && !supportEmail && !supportWhatsapp && (
            <p className="ef-text-muted ef-text-sm">
              Links de comunidade e suporte serão exibidos quando configurados.
            </p>
          )}
        </div>

        {enrolled.map((slug) => {
          const course = getCourseBySlug(slug)
          if (!course) return null
          return (
            <div key={slug} className="ef-card ef-anim ef-anim-d1 ef-mb-24">
              <div className="ef-course-card-header">
                <div>
                  <p className="ef-eyebrow-muted">Seu curso</p>
                  <h2 className="ef-course-card-title">{course.name}</h2>
                </div>
              </div>
              {user ? (
                <CourseProgress uid={user.uid} courseId={slug} studentName={studentName} />
              ) : (
                <div className="ef-skeleton-bar" />
              )}
            </div>
          )
        })}

        <div className="ef-card ef-anim ef-anim-d2">
          <p className="ef-eyebrow-muted ef-mb-12">Explorar catálogo</p>
          <div className="ef-catalog-mini">
            {COURSES.filter((c) => !enrolled.includes(c.slug)).map((c) => (
              <div key={c.slug} className="ef-catalog-mini-item">
                <div>
                  <p className="ef-text-primary ef-fw-700">{c.name}</p>
                  <p className="ef-text-sm">{c.shortDescription}</p>
                </div>
                <Link href={`/checkout?course=${c.slug}`} className="ef-btn ef-btn-ghost ef-btn-sm">
                  Matricular
                </Link>
              </div>
            ))}
            {COURSES.every((c) => enrolled.includes(c.slug)) && (
              <p className="ef-text-muted">Você já está em todos os cursos disponíveis.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default withAuth(PortalPage, 'student')
