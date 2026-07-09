export interface Lesson {
  id: string
  title: string
  /** Conteúdo em texto simples (parágrafos separados por \n\n) */
  content: string
  /** URL de embed YouTube ou Vimeo (opcional) */
  videoUrl?: string
}

export interface Module {
  id: string
  title: string
  lessons: Lesson[]
}

export interface Course {
  id: string
  slug: string
  name: string
  priceCents: number
  description: string
  shortDescription: string
  includes: string[]
  modules: Module[]
}

const YT = (id: string) => `https://www.youtube.com/embed/${id}`

export const COURSES: Course[] = [
  {
    id: 'mentoria-eduflow',
    slug: 'mentoria-eduflow',
    name: 'Mentoria EduFlow Pro',
    priceCents: 49700,
    shortDescription: 'Acelere sua carreira com mentoria personalizada e conteúdo prático.',
    description:
      'Programa completo de mentoria com 5 módulos práticos, comunidade exclusiva e certificado de conclusão. Do fundamento à execução — direto ao ponto.',
    includes: [
      '5 módulos + 17 aulas',
      'Acesso vitalício ao portal',
      'Comunidade exclusiva',
      'Certificado de conclusão',
      'Suporte da equipe',
    ],
    modules: [
      {
        id: 'modulo-1',
        title: 'Módulo 1 — Fundamentos',
        lessons: [
          {
            id: 'mod1-aula1',
            title: 'Aula 1 — Introdução ao programa',
            videoUrl: YT('rfscVS0vtbw'),
            content:
              'Bem-vindo à Mentoria EduFlow Pro.\n\nNesta aula você entende a estrutura do programa, como usar o portal e o que esperar de cada módulo.\n\nDefina um horário semanal de estudo e anote seus objetivos antes de avançar.',
          },
          {
            id: 'mod1-aula2',
            title: 'Aula 2 — Mentalidade de crescimento',
            videoUrl: YT('75GFzikmRY0'),
            content:
              'A mentalidade de crescimento é a base de qualquer progresso sustentável.\n\nVocê vai aprender a separar esforço de resultado, tratar erros como dados e manter consistência mesmo sem motivação.\n\nExercício: escreva três crenças limitantes e uma evidência que as contradiz.',
          },
          {
            id: 'mod1-aula3',
            title: 'Aula 3 — Definindo seus objetivos',
            videoUrl: YT('unpOY4i8HT8'),
            content:
              'Objetivos vagos geram progresso vago.\n\nUse o formato: resultado mensurável + prazo + critério de sucesso.\n\nAo final desta aula, você deve ter um objetivo principal para os próximos 90 dias.',
          },
        ],
      },
      {
        id: 'modulo-2',
        title: 'Módulo 2 — Estratégia e Planejamento',
        lessons: [
          {
            id: 'mod2-aula1',
            title: 'Aula 1 — Mapeando o caminho',
            videoUrl: YT('8jPQjjsBbIc'),
            content:
              'Quebre o objetivo em etapas. Cada etapa precisa de uma entrega clara.\n\nMapeie dependências e riscos antes de começar a execução.',
          },
          {
            id: 'mod2-aula2',
            title: 'Aula 2 — Gestão de tempo e prioridades',
            videoUrl: YT('iONDebHX9qk'),
            content:
              'Priorize pelo impacto, não pela urgência aparente.\n\nProteja blocos de foco e elimine trabalho que não move o objetivo principal.',
          },
          {
            id: 'mod2-aula3',
            title: 'Aula 3 — Criando seu plano de ação',
            content:
              'Transforme a estratégia em um plano semanal concreto.\n\nListe 3 ações por semana, com prazo e definição de “feito”.',
          },
          {
            id: 'mod2-aula4',
            title: 'Aula 4 — Ferramentas essenciais',
            content:
              'Escolha poucas ferramentas e use-as bem: agenda, lista de tarefas e um lugar único para notas.\n\nA ferramenta certa reduz atrito; a ferramenta demais cria distração.',
          },
        ],
      },
      {
        id: 'modulo-3',
        title: 'Módulo 3 — Execução',
        lessons: [
          {
            id: 'mod3-aula1',
            title: 'Aula 1 — Da teoria à prática',
            videoUrl: YT('ZXsQAXx_ao0'),
            content:
              'Comece pequeno, mas comece hoje.\n\nA primeira versão imperfeita vale mais do que o plano perfeito nunca executado.',
          },
          {
            id: 'mod3-aula2',
            title: 'Aula 2 — Superando obstáculos',
            content:
              'Obstáculos são esperados. Classifique-os: falta de clareza, falta de habilidade ou falta de energia.\n\nCada tipo pede uma resposta diferente.',
          },
          {
            id: 'mod3-aula3',
            title: 'Aula 3 — Consistência e disciplina',
            content:
              'Disciplina é o sistema que funciona quando a motivação some.\n\nCrie gatilhos ambientais e rotinas mínimas para dias ruins.',
          },
        ],
      },
      {
        id: 'modulo-4',
        title: 'Módulo 4 — Análise e Resultados',
        lessons: [
          {
            id: 'mod4-aula1',
            title: 'Aula 1 — Métricas que importam',
            content:
              'Escolha 1–3 métricas líderes. Ignore vaidade.\n\nSe a métrica não muda uma decisão, ela não serve.',
          },
          {
            id: 'mod4-aula2',
            title: 'Aula 2 — Análise de desempenho',
            content:
              'Revise semanalmente: o que funcionou, o que travou, o que muda na próxima semana.\n\nDocumente aprendizados em poucas linhas.',
          },
          {
            id: 'mod4-aula3',
            title: 'Aula 3 — Ajustes e otimização',
            content:
              'Otimize o gargalo, não o que já funciona.\n\nFaça um ajuste por vez para saber o que causou o resultado.',
          },
          {
            id: 'mod4-aula4',
            title: 'Aula 4 — Celebrando conquistas',
            content:
              'Reconhecer progresso sustenta o hábito.\n\nCelebre marcos intermediários — não só o resultado final.',
          },
        ],
      },
      {
        id: 'modulo-5',
        title: 'Módulo 5 — Próximos Passos',
        lessons: [
          {
            id: 'mod5-aula1',
            title: 'Aula 1 — Escalando seus resultados',
            content:
              'Com o sistema funcionando, aumente volume ou complexidade com cuidado.\n\nEscale o que já é previsível.',
          },
          {
            id: 'mod5-aula2',
            title: 'Aula 2 — Construindo sua rede',
            content:
              'Relacionamentos aceleram oportunidades.\n\nContribua antes de pedir. Mantenha contato com quem compartilha seus objetivos.',
          },
          {
            id: 'mod5-aula3',
            title: 'Aula 3 — Visão de longo prazo',
            content:
              'Defina a próxima meta de 12 meses e o próximo ciclo de 90 dias.\n\nBaixe seu certificado ao concluir 100% do curso — e continue o ciclo.',
          },
        ],
      },
    ],
  },
  {
    id: 'produtividade-avancada',
    slug: 'produtividade-avancada',
    name: 'Produtividade Avançada',
    priceCents: 29700,
    shortDescription: 'Sistemas práticos para foco profundo, rotina e entrega consistente.',
    description:
      'Curso complementar focado em sistemas de produtividade: foco profundo, gestão de energia e rituais de revisão. Ideal para quem já tem direção e precisa de execução previsível.',
    includes: [
      '3 módulos + 9 aulas',
      'Acesso vitalício',
      'Certificado de conclusão',
      'Comunidade Discord',
      'Suporte por e-mail',
    ],
    modules: [
      {
        id: 'pa-mod1',
        title: 'Módulo 1 — Foco Profundo',
        lessons: [
          {
            id: 'pa-m1-a1',
            title: 'Aula 1 — Anatomia da distração',
            videoUrl: YT('fpMheY4dKVg'),
            content:
              'Entenda os gatilhos de distração e como o ambiente molda sua atenção.\n\nMapeie as 5 interrupções mais comuns do seu dia.',
          },
          {
            id: 'pa-m1-a2',
            title: 'Aula 2 — Blocos de foco',
            content:
              'Desenhe blocos de 50–90 minutos com início e fim claros.\n\nProteja pelo menos um bloco por dia útil.',
          },
          {
            id: 'pa-m1-a3',
            title: 'Aula 3 — Ambiente à prova de interrupção',
            content:
              'Configure notificações, espaço físico e regras sociais.\n\nO ambiente deve tornar o foco o caminho de menor resistência.',
          },
        ],
      },
      {
        id: 'pa-mod2',
        title: 'Módulo 2 — Energia e Rotina',
        lessons: [
          {
            id: 'pa-m2-a1',
            title: 'Aula 1 — Ciclos de energia',
            content:
              'Alinhe tarefas pesadas aos seus picos de energia.\n\nReserve tarefas administrativas para vales naturais.',
          },
          {
            id: 'pa-m2-a2',
            title: 'Aula 2 — Rotina matinal mínima',
            content:
              'Uma rotina curta e repetível supera uma rotina ambiciosa e inconsistente.\n\nDefina 3 passos que cabem em 20 minutos.',
          },
          {
            id: 'pa-m2-a3',
            title: 'Aula 3 — Encerramento do dia',
            content:
              'Feche o dia com uma revisão de 5 minutos: o que avançou, o que fica para amanhã.\n\nIsso reduz ansiedade e melhora o sono cognitivo.',
          },
        ],
      },
      {
        id: 'pa-mod3',
        title: 'Módulo 3 — Sistemas de Entrega',
        lessons: [
          {
            id: 'pa-m3-a1',
            title: 'Aula 1 — Lista única de trabalho',
            content:
              'Centralize tarefas em um único sistema.\n\nSepare captura rápida de planejamento deliberado.',
          },
          {
            id: 'pa-m3-a2',
            title: 'Aula 2 — Revisão semanal',
            content:
              'A revisão semanal é o motor do sistema.\n\nReserve 30 minutos fixos para limpar, priorizar e planejar.',
          },
          {
            id: 'pa-m3-a3',
            title: 'Aula 3 — Mantendo o sistema vivo',
            content:
              'Sistemas morrem por complexidade.\n\nSimplifique até caber na vida real — e celebre a consistência.',
          },
        ],
      },
    ],
  },
]

export function getCourseBySlug(slug: string): Course | undefined {
  return COURSES.find((c) => c.slug === slug)
}

export function getCourseById(id: string): Course | undefined {
  return COURSES.find((c) => c.id === id)
}

export function getAllLessons(course: Course): Lesson[] {
  return course.modules.flatMap((m) => m.lessons)
}

export function getLessonIds(course: Course): string[] {
  return getAllLessons(course).map((l) => l.id)
}

export function calcCourseProgressPct(course: Course, completedLessons: string[]): number {
  const total = getLessonIds(course).length
  if (total === 0) return 0
  const valid = completedLessons.filter((id) => getLessonIds(course).includes(id))
  return Math.round((valid.length / total) * 100)
}

export function findLesson(
  courseSlug: string,
  lessonId: string
): { course: Course; courseModule: Module; lesson: Lesson; index: number; total: number } | null {
  const course = getCourseBySlug(courseSlug)
  if (!course) return null
  const all = getAllLessons(course)
  const index = all.findIndex((l) => l.id === lessonId)
  if (index < 0) return null
  const lesson = all[index]
  const courseModule = course.modules.find((m) => m.lessons.some((l) => l.id === lessonId))!
  return { course, courseModule, lesson, index, total: all.length }
}

export function formatPriceBRL(cents: number): string {
  return `R$ ${(cents / 100).toFixed(0)}`
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim())
}
