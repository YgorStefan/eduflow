import { createMocks } from 'node-mocks-http'

jest.mock('@/lib/stripe', () => ({
  stripe: {
    paymentIntents: {
      create: jest.fn().mockResolvedValue({ client_secret: 'cs_test_abc' }),
    },
  },
}))

import handler from '@/pages/api/create-payment-intent'
import { stripe } from '@/lib/stripe'

describe('POST /api/create-payment-intent', () => {
  it('rejeita método diferente de POST', async () => {
    const { req, res } = createMocks({ method: 'GET' })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(405)
  })

  it('rejeita e-mail inválido', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'João', email: 'invalido', course: 'mentoria-eduflow' },
    })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(400)
  })

  it('rejeita curso inexistente', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'João Silva', email: 'joao@email.com', course: 'curso-fake' },
    })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(400)
    expect(JSON.parse(res._getData()).error).toMatch(/não encontrado/i)
  })

  it('ignora amount do client e usa preço do catálogo', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        name: 'João Silva',
        email: 'joao@email.com',
        course: 'mentoria-eduflow',
        amount: 1, // tentativa de fraude
      },
    })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(200)
    expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 49700, currency: 'brl' })
    )
    const data = JSON.parse(res._getData())
    expect(data.clientSecret).toBe('cs_test_abc')
    expect(data.amount).toBe(49700)
  })

  it('usa preço do segundo curso', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        name: 'Maria',
        email: 'maria@email.com',
        course: 'produtividade-avancada',
      },
    })
    await handler(req, res)
    expect(res._getStatusCode()).toBe(200)
    expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 29700 })
    )
  })
})
