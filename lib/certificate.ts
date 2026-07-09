/** Desenha certificado no canvas e dispara download PNG. */
export function downloadCertificate(opts: {
  studentName: string
  courseName: string
  completedAt?: Date
}): void {
  const width = 1200
  const height = 850
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const date = opts.completedAt ?? new Date()
  const dateStr = date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  // Fundo
  ctx.fillStyle = '#0d0f14'
  ctx.fillRect(0, 0, width, height)

  // Borda
  ctx.strokeStyle = '#9333ea'
  ctx.lineWidth = 4
  ctx.strokeRect(40, 40, width - 80, height - 80)
  ctx.strokeStyle = 'rgba(147,51,234,0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(55, 55, width - 110, height - 110)

  ctx.fillStyle = '#9333ea'
  ctx.font = '700 22px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('EDUFLOW PRO', width / 2, 140)

  ctx.fillStyle = '#8892a4'
  ctx.font = '500 18px system-ui, sans-serif'
  ctx.fillText('CERTIFICADO DE CONCLUSÃO', width / 2, 180)

  ctx.fillStyle = '#f0f4ff'
  ctx.font = '400 20px system-ui, sans-serif'
  ctx.fillText('Certificamos que', width / 2, 280)

  ctx.font = '800 48px system-ui, sans-serif'
  ctx.fillText(opts.studentName, width / 2, 360)

  ctx.fillStyle = '#8892a4'
  ctx.font = '400 20px system-ui, sans-serif'
  ctx.fillText('concluiu com êxito o curso', width / 2, 420)

  ctx.fillStyle = '#a855f7'
  ctx.font = '700 32px system-ui, sans-serif'
  ctx.fillText(opts.courseName, width / 2, 480)

  ctx.fillStyle = '#4b5568'
  ctx.font = '400 16px system-ui, sans-serif'
  ctx.fillText(dateStr, width / 2, 580)

  ctx.fillStyle = '#8892a4'
  ctx.font = '400 14px system-ui, sans-serif'
  ctx.fillText('Documento gerado digitalmente pela plataforma EduFlow Pro', width / 2, 720)

  const link = document.createElement('a')
  link.download = `certificado-eduflow-${opts.courseName.toLowerCase().replace(/\s+/g, '-')}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}
