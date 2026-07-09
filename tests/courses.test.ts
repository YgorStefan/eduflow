import {
  COURSES,
  getCourseBySlug,
  getLessonIds,
  calcCourseProgressPct,
  findLesson,
  isValidEmail,
  formatPriceBRL,
} from '@/lib/courses'

describe('courses catalog', () => {
  it('tem exatamente 2 cursos', () => {
    expect(COURSES).toHaveLength(2)
  })

  it('slugs são únicos', () => {
    const slugs = COURSES.map((c) => c.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('getCourseBySlug encontra mentoria', () => {
    expect(getCourseBySlug('mentoria-eduflow')?.priceCents).toBe(49700)
  })

  it('getCourseBySlug retorna undefined para slug inválido', () => {
    expect(getCourseBySlug('nao-existe')).toBeUndefined()
  })

  it('mentoria tem 17 aulas', () => {
    const c = getCourseBySlug('mentoria-eduflow')!
    expect(getLessonIds(c)).toHaveLength(17)
  })

  it('produtividade tem 9 aulas', () => {
    const c = getCourseBySlug('produtividade-avancada')!
    expect(getLessonIds(c)).toHaveLength(9)
  })

  it('calcCourseProgressPct retorna 100 com todas as aulas', () => {
    const c = getCourseBySlug('mentoria-eduflow')!
    expect(calcCourseProgressPct(c, getLessonIds(c))).toBe(100)
  })

  it('findLesson resolve aula e índice', () => {
    const found = findLesson('mentoria-eduflow', 'mod1-aula1')
    expect(found?.lesson.title).toMatch(/Introdução/)
    expect(found?.index).toBe(0)
  })

  it('isValidEmail', () => {
    expect(isValidEmail('a@b.com')).toBe(true)
    expect(isValidEmail('x')).toBe(false)
  })

  it('formatPriceBRL', () => {
    expect(formatPriceBRL(49700)).toBe('R$ 497')
  })
})
