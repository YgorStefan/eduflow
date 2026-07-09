import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot, updateDoc, arrayUnion, setDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase-client'
import { findLesson, getAllLessons } from '@/lib/courses'
import { renderPlainContent } from '@/lib/markdown'
import { LessonPlayer } from '@/components/portal/LessonPlayer'
import { withAuth } from '@/middleware/withAuth'

function LessonPage() {
  const router = useRouter()
  const lessonId = typeof router.query.lessonId === 'string' ? router.query.lessonId : ''
  const courseSlug =
    typeof router.query.course === 'string' ? router.query.course : 'mentoria-eduflow'

  const found = lessonId ? findLesson(courseSlug, lessonId) : null
  const [uid, setUid] = useState<string | null>(null)
  const [completed, setCompleted] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let unsubProgress: (() => void) | null = null
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      unsubProgress?.()
      if (!user) return
      setUid(user.uid)
      unsubProgress = onSnapshot(
        doc(db, 'courses', courseSlug, 'progress', user.uid),
        (snap) => {
          setCompleted(snap.exists() ? snap.data()?.completed_lessons ?? [] : [])
        }
      )
    })
    return () => {
      unsubAuth()
      unsubProgress?.()
    }
  }, [courseSlug])

  if (!router.isReady) return null

  if (!found) {
    return (
      <div className="ef-page-app">
        <main className="ef-portal-main">
          <p>Aula não encontrada.</p>
          <Link href="/portal">← Voltar ao portal</Link>
        </main>
      </div>
    )
  }

  const { course, courseModule, lesson, index, total } = found
  const all = getAllLessons(course)
  const prev = index > 0 ? all[index - 1] : null
  const next = index < total - 1 ? all[index + 1] : null
  const done = completed.includes(lesson.id)

  async function markComplete() {
    if (!uid || done) return
    setSaving(true)
    const ref = doc(db, 'courses', course.slug, 'progress', uid)
    try {
      await updateDoc(ref, { completed_lessons: arrayUnion(lesson.id) })
    } catch {
      await setDoc(ref, { completed_lessons: [lesson.id] }, { merge: true })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="ef-page-app">
      <nav className="ef-nav">
        <div className="ef-nav-inner">
          <Link href="/portal" className="ef-nav-brand ef-nav-brand-link">
            <span>⚡</span>
            <span>EduFlow Pro</span>
          </Link>
          <Link href="/portal" className="ef-btn ef-btn-ghost ef-btn-sm">
            ← Portal
          </Link>
        </div>
      </nav>

      <main className="ef-lesson-main">
        <p className="ef-eyebrow">{courseModule.title}</p>
        <h1 className="ef-lesson-title">{lesson.title}</h1>
        <p className="ef-text-muted ef-mb-24">
          Aula {index + 1} de {total} · {course.name}
        </p>

        {lesson.videoUrl && (
          <div className="ef-mb-28">
            <LessonPlayer videoUrl={lesson.videoUrl} title={lesson.title} />
          </div>
        )}

        <article
          className="ef-lesson-content ef-card ef-mb-28"
          dangerouslySetInnerHTML={{ __html: renderPlainContent(lesson.content) }}
        />

        <div className="ef-lesson-actions">
          <button
            type="button"
            className={`ef-btn ${done ? 'ef-btn-ghost' : 'ef-btn-primary'}`}
            onClick={markComplete}
            disabled={done || saving}
          >
            {done ? 'Aula concluída ✓' : saving ? 'Salvando...' : 'Marcar como concluída'}
          </button>

          <div className="ef-lesson-nav">
            {prev ? (
              <Link
                href={`/portal/aula/${prev.id}?course=${course.slug}`}
                className="ef-btn ef-btn-ghost"
              >
                ← Anterior
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/portal/aula/${next.id}?course=${course.slug}`}
                className="ef-btn ef-btn-ghost"
              >
                Próxima →
              </Link>
            ) : (
              <Link href="/portal" className="ef-btn ef-btn-primary">
                Voltar ao portal
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default withAuth(LessonPage, 'student')
