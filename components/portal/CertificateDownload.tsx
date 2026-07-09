import { downloadCertificate } from '@/lib/certificate'

export function CertificateDownload({
  studentName,
  courseName,
}: {
  studentName: string
  courseName: string
}) {
  return (
    <div className="ef-cert-banner">
      <div>
        <p className="ef-cert-title">Curso concluído!</p>
        <p className="ef-cert-desc">Baixe seu certificado de conclusão em PNG.</p>
      </div>
      <button
        type="button"
        className="ef-btn ef-btn-primary"
        onClick={() => downloadCertificate({ studentName, courseName })}
      >
        Baixar certificado
      </button>
    </div>
  )
}
