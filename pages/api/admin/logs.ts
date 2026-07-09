import type { NextApiRequest, NextApiResponse } from 'next'
import { requireAdmin } from '@/lib/admin-auth'
import { supabaseAdmin } from '@/lib/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).end()

  const adminUid = await requireAdmin(req, res)
  if (!adminUid) return

  const [{ data: errors }, { data: churn }] = await Promise.all([
    supabaseAdmin
      .from('error_logs')
      .select('id, event, error, created_at')
      .order('created_at', { ascending: false })
      .limit(30),
    supabaseAdmin
      .from('churn_alerts')
      .select('id, student_id, alerted_at, clickup_task_id, students(name, email)')
      .order('alerted_at', { ascending: false })
      .limit(30),
  ])

  return res.json({
    error_logs: errors ?? [],
    churn_alerts: churn ?? [],
  })
}
