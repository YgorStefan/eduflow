import { useCallback, useEffect, useState } from 'react'
import { StudentTable } from '@/components/admin/StudentTable'
import { RevenueChart } from '@/components/admin/RevenueChart'
import { withAuth } from '@/middleware/withAuth'
import { signOut, getIdToken, onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebase-client'

interface Student {
  id: string
  name: string
  email: string
  created_at: string
  enrollments: { course: string; status: string }[]
  payments: { amount: number; status: string; paid_at: string }[]
}

interface LogsPayload {
  error_logs: { id: string; event: string; error: string; created_at: string }[]
  churn_alerts: {
    id: string
    student_id: string
    alerted_at: string
    clickup_task_id: string | null
    students: { name: string; email: string } | { name: string; email: string }[] | null
  }[]
}

function MetricCard({
  label,
  value,
  icon,
  color,
}: {
  label: string
  value: string
  icon: string
  color?: 'purple' | 'green'
}) {
  return (
    <div className={`ef-card ef-anim ef-metric ${color ? `ef-metric-${color}` : ''}`}>
      <div className="ef-metric-top">
        <p className="ef-eyebrow-muted">{label}</p>
        <span className="ef-metric-icon">{icon}</span>
      </div>
      <p className={`ef-metric-value ${color ? `ef-metric-value-${color}` : ''}`}>{value}</p>
    </div>
  )
}

function AdminPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [logs, setLogs] = useState<LogsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [token, setToken] = useState<string | null>(null)

  const load = useCallback(async (idToken: string) => {
    setError(null)
    try {
      const [studentsRes, logsRes] = await Promise.all([
        fetch('/api/admin/students', { headers: { Authorization: `Bearer ${idToken}` } }),
        fetch('/api/admin/logs', { headers: { Authorization: `Bearer ${idToken}` } }),
      ])
      if (!studentsRes.ok) {
        const body = await studentsRes.json().catch(() => ({}))
        throw new Error(body.error ?? 'Falha ao carregar alunos')
      }
      const studentsData = await studentsRes.json()
      setStudents(Array.isArray(studentsData) ? studentsData : [])
      if (logsRes.ok) {
        setLogs(await logsRes.json())
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setLoading(false)
        return
      }
      getIdToken(user).then((t) => {
        setToken(t)
        load(t)
      })
    })
    return unsub
  }, [load])

  async function handleAction(
    student: Student,
    action: 'suspend' | 'reactivate' | 'resend_invite'
  ) {
    if (!token) return
    setActionLoading(student.id)
    setError(null)
    try {
      const res = await fetch('/api/admin/student-action', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: student.id,
          email: student.email,
          action,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Ação falhou')
      await load(token)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ação falhou')
    } finally {
      setActionLoading(null)
    }
  }

  const allPayments = students.flatMap((s) => s.payments.filter((p) => p.status === 'succeeded'))
  const totalRevenue = allPayments.reduce((acc, p) => acc + p.amount, 0)
  const activeStudents = students.filter((s) =>
    s.enrollments.some((e) => e.status === 'active')
  ).length

  return (
    <div className="ef-page-app">
      <nav className="ef-nav">
        <div className="ef-nav-inner">
          <div className="ef-nav-brand">
            <span>⚡</span>
            <span>EduFlow Pro</span>
            <span className="ef-admin-pill">Admin</span>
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

      <main className="ef-admin-main">
        <div className="ef-anim ef-mb-32">
          <p className="ef-eyebrow-muted">Visão geral</p>
          <h1 className="ef-page-title">Dashboard</h1>
        </div>

        {error && (
          <div className="ef-alert-error ef-mb-20" role="alert">
            {error}
          </div>
        )}

        <div className="ef-metrics-grid ef-mb-28">
          <MetricCard label="Total de alunos" value={String(students.length)} icon="👥" />
          <MetricCard label="Alunos ativos" value={String(activeStudents)} icon="✅" />
          <MetricCard
            label="Faturamento total"
            value={`R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            icon="💰"
            color="green"
          />
        </div>

        <div className="ef-card ef-anim ef-anim-d1 ef-mb-24">
          <p className="ef-eyebrow-muted ef-mb-24">Faturamento mensal</p>
          <RevenueChart payments={allPayments} />
        </div>

        <div className="ef-card ef-anim ef-anim-d2 ef-mb-24">
          <div className="ef-admin-table-head">
            <p className="ef-eyebrow-muted">Alunos matriculados</p>
            <input
              className="ef-input ef-search-input"
              placeholder="Buscar por nome, e-mail ou curso..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar alunos"
            />
          </div>
          {loading ? (
            <div className="ef-empty-state">Carregando...</div>
          ) : (
            <StudentTable
              students={students}
              search={search}
              onAction={handleAction}
              actionLoading={actionLoading}
            />
          )}
        </div>

        <div className="ef-admin-logs-grid">
          <div className="ef-card ef-anim ef-anim-d3">
            <p className="ef-eyebrow-muted ef-mb-16">Alertas de churn</p>
            {!logs?.churn_alerts?.length ? (
              <p className="ef-text-muted ef-text-sm">Nenhum alerta recente.</p>
            ) : (
              <ul className="ef-log-list">
                {logs.churn_alerts.map((a) => {
                  const student = Array.isArray(a.students) ? a.students[0] : a.students
                  return (
                    <li key={a.id} className="ef-log-item">
                      <span className="ef-text-primary ef-fw-600">
                        {student?.name ?? a.student_id}
                      </span>
                      <span className="ef-text-muted ef-text-sm">
                        {new Date(a.alerted_at).toLocaleString('pt-BR')}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="ef-card ef-anim ef-anim-d3">
            <p className="ef-eyebrow-muted ef-mb-16">Logs de erro</p>
            {!logs?.error_logs?.length ? (
              <p className="ef-text-muted ef-text-sm">Nenhum erro registrado.</p>
            ) : (
              <ul className="ef-log-list">
                {logs.error_logs.map((e) => (
                  <li key={e.id} className="ef-log-item">
                    <span className="ef-text-primary ef-fw-600">{e.event}</span>
                    <span className="ef-text-muted ef-text-sm ef-log-error">{e.error}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default withAuth(AdminPage, 'admin')
