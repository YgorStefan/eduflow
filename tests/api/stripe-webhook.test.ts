import { createMocks } from 'node-mocks-http'

const mockFrom = jest.fn()

jest.mock('@/lib/supabase', () => ({
  supabaseAdmin: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}))

jest.mock('@/lib/firebase-admin', () => ({
  adminDb: {
    collection: jest.fn().mockReturnValue({
      doc: jest.fn().mockReturnValue({
        get: jest.fn().mockResolvedValue({ exists: false, data: () => null }),
        set: jest.fn().mockResolvedValue(undefined),
      }),
    }),
  },
  adminAuth: {
    getUserByEmail: jest.fn().mockRejectedValue({ code: 'auth/user-not-found' }),
    createUser: jest.fn().mockResolvedValue({ uid: 'firebase-uid-123' }),
  },
}))

jest.mock('@/lib/stripe', () => ({
  stripe: {
    webhooks: {
      constructEvent: jest.fn(),
    },
  },
}))

import handler from '@/pages/api/webhooks/stripe'
import { stripe } from '@/lib/stripe'

function chain(result: { data?: unknown; error?: unknown }) {
  const obj: Record<string, jest.Mock> = {}
  const methods = ['select', 'insert', 'eq', 'maybeSingle', 'single', 'limit', 'order']
  for (const m of methods) {
    obj[m] = jest.fn().mockReturnValue(obj)
  }
  obj.maybeSingle = jest.fn().mockResolvedValue(result)
  obj.single = jest.fn().mockResolvedValue(result)
  // insert().select().single() path
  obj.insert = jest.fn().mockReturnValue({
    ...obj,
    select: jest.fn().mockReturnValue({
      single: jest.fn().mockResolvedValue(result),
    }),
    then: undefined,
  })
  // Allow await on insert directly
  const insertResult = { error: result.error ?? null, data: result.data ?? null }
  obj.insert = jest.fn().mockImplementation(() => {
    const chainable: Record<string, unknown> = {
      select: jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue(result),
      }),
    }
    // Make it thenable for await insert()
    Object.assign(chainable, {
      then: (resolve: (v: unknown) => void) => resolve(insertResult),
    })
    return chainable
  })
  return obj
}

describe('POST /api/webhooks/stripe', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true })
    mockFrom.mockReset()
  })
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('retorna 400 para assinatura inválida', async () => {
    ;(stripe.webhooks.constructEvent as jest.Mock).mockImplementationOnce(() => {
      throw new Error('Invalid signature')
    })

    const { req, res } = createMocks({
      method: 'POST',
      body: Buffer.from('{}'),
      headers: { 'stripe-signature': 'bad' },
    })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(400)
  })

  it('retorna 200 e processa payment_intent.succeeded', async () => {
    ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValueOnce({
      id: 'evt_test_1',
      type: 'payment_intent.succeeded',
      data: {
        object: {
          id: 'pi_test_123',
          amount: 49700,
          metadata: {
            customer_name: 'João Silva',
            customer_email: 'joao@email.com',
            course: 'mentoria-eduflow',
          },
        },
      },
    })

    // processed_stripe_events check → not found
    // students lookup → found
    // enrollments lookup → not found
    // payments insert → ok
    // processed insert → ok
    let call = 0
    mockFrom.mockImplementation((table: string) => {
      call++
      if (table === 'processed_stripe_events') {
        if (call === 1) return chain({ data: null, error: null })
        return chain({ data: { event_id: 'evt_test_1' }, error: null })
      }
      if (table === 'students') return chain({ data: { id: 'student-uuid' }, error: null })
      if (table === 'enrollments') return chain({ data: null, error: null })
      if (table === 'payments') return chain({ data: null, error: null })
      if (table === 'error_logs') return chain({ data: null, error: null })
      return chain({ data: null, error: null })
    })

    const { req, res } = createMocks({
      method: 'POST',
      body: Buffer.from('{}'),
      headers: { 'stripe-signature': 'valid' },
    })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(200)
  })

  it('retorna 200 duplicate para evento já processado', async () => {
    ;(stripe.webhooks.constructEvent as jest.Mock).mockReturnValueOnce({
      id: 'evt_dup',
      type: 'payment_intent.succeeded',
      data: { object: { id: 'pi_x', amount: 100, metadata: {} } },
    })

    mockFrom.mockImplementation(() =>
      chain({ data: { event_id: 'evt_dup' }, error: null })
    )

    const { req, res } = createMocks({
      method: 'POST',
      body: Buffer.from('{}'),
      headers: { 'stripe-signature': 'valid' },
    })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(200)
    expect(JSON.parse(res._getData())).toMatchObject({ duplicate: true })
  })
})
