/**
 * Compatibilidade com o curso principal (Mentoria EduFlow Pro).
 * Catálogo completo: lib/courses.ts
 */
import {
  getCourseBySlug,
  getLessonIds,
  calcCourseProgressPct,
  type Lesson,
  type Module,
} from '@/lib/courses'

export type { Lesson, Module }

const mentoria = getCourseBySlug('mentoria-eduflow')!

export const COURSE_MODULES: Module[] = mentoria.modules
export const ALL_LESSON_IDS = getLessonIds(mentoria)
export const TOTAL_LESSONS = ALL_LESSON_IDS.length

export function calcProgressPct(completedLessons: string[]): number {
  return calcCourseProgressPct(mentoria, completedLessons)
}
