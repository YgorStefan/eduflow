import { useEffect, useState } from 'react'
import Link from 'next/link'
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase-client'
import { getCourseBySlug, calcCourseProgressPct, getLessonIds, getAllLessons } from '@/lib/courses'
import { CertificateDownload } from '@/components/portal/CertificateDownload'

interface Progress {
  completed_lessons: string[]
}

export function CourseProgress({
  uid,
  courseId,
  studentName,
}: {
  uid: string
  courseId: string
  studentName: string
}) {
  const course = getCourseBySlug(courseId)
  const [completed, setCompleted] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!course) return
    const ref = doc(db, 'courses', courseId, 'progress', uid)
    return onSnapshot(
      ref,
      (snap) => {
        setCompleted(snap.exists() ? (snap.data() as Progress).completed_lessons ?? [] : [])
        setLoaded(true)
        setError(null)
      },
      () => {
        setError('Não foi possível carregar o progresso.')
        setLoaded(true)
      }
    )
  }, [uid, courseId, course])

  async function toggle(lessonId: string) {
    const ref = doc(db, 'courses', courseId, 'progress', uid)
    const done = completed.includes(lessonId)
    try {
      await updateDoc(ref, {
        completed_lessons: done ? arrayRemove(lessonId) : arrayUnion(lessonId),
      })
    } catch {
      await setDoc(ref, { completed_lessons: [lessonId] }, { merge: true })
    }
  }

  if (!course) {
    return <p className="ef-text-muted">Curso não encontrado no catálogo.</p>
  }

  if (!loaded) {
    return <div className="ef-skeleton-bar" />
  }

  const pct = calcCourseProgressPct(course, completed)
  const total = getLessonIds(course).length
  const firstIncomplete = getAllLessons(course).find((l) => !completed.includes(l.id))

  return (
    <div>
      {error && <div className="ef-alert-error ef-mb-16" role="alert">{error}</div>}

      <div className="ef-progress-header">
        <span className="ef-progress-count">
          {completed.length} / {total} aulas
        </span>
        <span className="ef-progress-pct">{pct}%</span>
      </div>
      <div className="ef-progress-track ef-mb-28">
        <div className="ef-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      {pct === 100 && (
        <div className="ef-mb-24">
          <CertificateDownload studentName={studentName || 'Aluno'} courseName={course.name} />
        </div>
      )}

      {firstIncomplete && (
        <Link
          href={`/portal/aula/${firstIncomplete.id}?course=${course.slug}`}
          className="ef-btn ef-btn-primary ef-mb-24"
        >
          Continuar: {firstIncomplete.title} →
        </Link>
      )}

      {course.modules.map((mod) => (
        <div key={mod.id} className="ef-module-block">
          <p className="ef-module-title">{mod.title}</p>
          {mod.lessons.map((lesson) => {
            const done = completed.includes(lesson.id)
            return (
              <div key={lesson.id} className={`ef-lesson-row ${done ? 'ef-lesson-done' : ''}`}>
                <button
                  type="button"
                  className={`ef-check ${done ? 'ef-check-on' : ''}`}
                  aria-label={done ? 'Desmarcar aula' : 'Marcar como concluída'}
                  onClick={() => toggle(lesson.id)}
                >
                  {done ? '✓' : ''}
                </button>
                <Link
                  href={`/portal/aula/${lesson.id}?course=${course.slug}`}
                  className="ef-lesson-link"
                >
                  {lesson.title}
                </Link>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
