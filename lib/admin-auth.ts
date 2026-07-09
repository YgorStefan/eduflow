import type { NextApiRequest, NextApiResponse } from 'next'
import { adminAuth, adminDb } from '@/lib/firebase-admin'

/** Verifica Bearer token Firebase + role admin. Retorna uid ou null (já enviou resposta). */
export async function requireAdmin(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<string | null> {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!token) {
    res.status(401).json({ error: 'Não autorizado' })
    return null
  }

  let uid: string
  try {
    const decoded = await adminAuth.verifyIdToken(token)
    uid = decoded.uid
  } catch {
    res.status(401).json({ error: 'Token inválido' })
    return null
  }

  const userSnap = await adminDb.collection('users').doc(uid).get()
  if (!userSnap.exists || userSnap.data()?.role !== 'admin') {
    res.status(403).json({ error: 'Acesso negado' })
    return null
  }

  return uid
}
