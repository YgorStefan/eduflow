import { createMocks } from 'node-mocks-http'

jest.mock('@/lib/firebase-admin', () => ({
  adminAuth: {
    verifyIdToken: jest.fn(),
  },
  adminDb: {
    collection: jest.fn().mockReturnValue({
      doc: jest.fn().mockReturnValue({
        get: jest.fn(),
      }),
    }),
  },
}))

jest.mock('@/lib/supabase', () => ({
  supabaseAdmin: {
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: [], error: null }),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({ error: null }),
    }),
  },
}))

import studentsHandler from '@/pages/api/admin/students'
import actionHandler from '@/pages/api/admin/student-action'
import { adminAuth, adminDb } from '@/lib/firebase-admin'

describe('Admin API auth', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('GET /api/admin/students retorna 401 sem token', async () => {
    const { req, res } = createMocks({ method: 'GET' })
    await studentsHandler(req, res)
    expect(res._getStatusCode()).toBe(401)
  })

  it('GET /api/admin/students retorna 403 para não-admin', async () => {
    ;(adminAuth.verifyIdToken as jest.Mock).mockResolvedValue({ uid: 'u1' })
    ;(adminDb.collection as jest.Mock).mockReturnValue({
      doc: () => ({
        get: async () => ({ exists: true, data: () => ({ role: 'student' }) }),
      }),
    })

    const { req, res } = createMocks({
      method: 'GET',
      headers: { authorization: 'Bearer tok' },
    })
    await studentsHandler(req, res)
    expect(res._getStatusCode()).toBe(403)
  })

  it('POST /api/admin/student-action rejeita ação inválida', async () => {
    ;(adminAuth.verifyIdToken as jest.Mock).mockResolvedValue({ uid: 'admin1' })
    ;(adminDb.collection as jest.Mock).mockReturnValue({
      doc: () => ({
        get: async () => ({ exists: true, data: () => ({ role: 'admin' }) }),
      }),
    })

    const { req, res } = createMocks({
      method: 'POST',
      headers: { authorization: 'Bearer tok' },
      body: { studentId: 's1', email: 'a@b.com', action: 'delete' },
    })
    await actionHandler(req, res)
    expect(res._getStatusCode()).toBe(400)
  })
})
