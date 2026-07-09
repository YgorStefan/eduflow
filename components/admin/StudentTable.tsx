interface Student {
  id: string
  name: string
  email: string
  created_at: string
  enrollments: { course: string; status: string }[]
  payments: { amount: number; status: string; paid_at: string }[]
}

type Action = 'suspend' | 'reactivate' | 'resend_invite'

export function StudentTable({
  students,
  onAction,
  actionLoading,
  search,
}: {
  students: Student[]
  onAction?: (student: Student, action: Action) => void
  actionLoading?: string | null
  search?: string
}) {
  const q = (search ?? '').trim().toLowerCase()
  const filtered = q
    ? students.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.enrollments.some((e) => e.course.toLowerCase().includes(q))
      )
    : students

  if (filtered.length === 0) {
    return (
      <div className="ef-empty-state">
        {students.length === 0
          ? 'Nenhum aluno cadastrado ainda.'
          : 'Nenhum aluno corresponde à busca.'}
      </div>
    )
  }

  return (
    <div className="ef-table-wrap">
      <table className="ef-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Email</th>
            <th>Curso</th>
            <th>Status</th>
            <th>Valor pago</th>
            {onAction && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {filtered.map((s) => {
            const paid = s.payments
              .filter((p) => p.status === 'succeeded')
              .reduce((acc, p) => acc + p.amount, 0)
            const status = s.enrollments[0]?.status ?? null
            const busy = actionLoading === s.id

            return (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td className="ef-td-muted">{s.email}</td>
                <td>{s.enrollments[0]?.course ?? '—'}</td>
                <td>
                  {status ? (
                    <span
                      className={`ef-badge ${
                        status === 'active' ? 'ef-badge-success' : 'ef-badge-error'
                      }`}
                    >
                      {status === 'active' ? 'Ativo' : status}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={paid > 0 ? 'ef-td-money' : 'ef-td-muted'}>
                  {paid > 0
                    ? `R$ ${paid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    : '—'}
                </td>
                {onAction && (
                  <td>
                    <div className="ef-action-row">
                      {status === 'suspended' ? (
                        <button
                          type="button"
                          className="ef-btn ef-btn-ghost ef-btn-xs"
                          disabled={busy}
                          onClick={() => onAction(s, 'reactivate')}
                        >
                          Reativar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="ef-btn ef-btn-ghost ef-btn-xs"
                          disabled={busy}
                          onClick={() => onAction(s, 'suspend')}
                        >
                          Suspender
                        </button>
                      )}
                      <button
                        type="button"
                        className="ef-btn ef-btn-ghost ef-btn-xs"
                        disabled={busy}
                        onClick={() => onAction(s, 'resend_invite')}
                      >
                        Reenviar convite
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
