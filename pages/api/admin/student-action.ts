import type { NextApiRequest, NextApiResponse } from 'next'
import { requireAdmin } from '@/lib/admin-auth'
import { supabaseAdmin } from '@/lib/supabase'
import { adminAuth, adminDb } from '@/lib/firebase-admin'

type Action = 'suspend' | 'reactivate' | 'resend_invite'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()

  const adminUid = await requireAdmin(req, res)
  if (!adminUid) return

  const { studentId, email, action } = req.body as {
    studentId?: string
    email?: string
    action?: Action
  }

  if (!studentId || !email || !action) {
    return res.status(400).json({ error: 'studentId, email e action são obrigatórios' })
  }

  if (!['suspend', 'reactivate', 'resend_invite'].includes(action)) {
    return res.status(400).json({ error: 'Ação inválida' })
  }

  try {
    if (action === 'resend_invite') {
      await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
        }
      )
      return res.json({ ok: true, action })
    }

    const accessEnabled = action === 'reactivate'
    const enrollStatus = action === 'reactivate' ? 'active' : 'suspended'

    // Atualiza enrollments no Supabase
    const { error: enrollErr } = await supabaseAdmin
      .from('enrollments')
      .update({ status: enrollStatus })
      .eq('student_id', studentId)

    if (enrollErr) {
      return res.status(500).json({ error: enrollErr.message })
    }

    // Atualiza Firebase Auth user + Firestore
    const fbUser = await adminAuth.getUserByEmail(email).catch(() => null)
    if (fbUser) {
      await adminDb.collection('users').doc(fbUser.uid).set(
        { access_enabled: accessEnabled },
        { merge: true }
      )
    }

    return res.json({ ok: true, action, access_enabled: accessEnabled })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return res.status(500).json({ error: msg })
  }
}
