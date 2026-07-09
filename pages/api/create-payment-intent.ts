import type { NextApiRequest, NextApiResponse } from 'next'
import { stripe } from '@/lib/stripe'
import { getCourseBySlug, isValidEmail } from '@/lib/courses'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()

  const { name, email, course } = req.body as {
    name?: string
    email?: string
    course?: string
    amount?: number
  }

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ error: 'Nome inválido' })
  }
  if (!email || typeof email !== 'string' || !isValidEmail(email)) {
    return res.status(400).json({ error: 'E-mail inválido' })
  }
  if (!course || typeof course !== 'string') {
    return res.status(400).json({ error: 'Curso obrigatório' })
  }

  const catalogCourse = getCourseBySlug(course)
  if (!catalogCourse) {
    return res.status(400).json({ error: 'Curso não encontrado' })
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: catalogCourse.priceCents,
      currency: 'brl',
      metadata: {
        customer_name: name.trim(),
        customer_email: email.trim().toLowerCase(),
        course: catalogCourse.slug,
      },
    })

    return res.json({
      clientSecret: paymentIntent.client_secret,
      amount: catalogCourse.priceCents,
      courseName: catalogCourse.name,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao criar pagamento'
    return res.status(500).json({ error: msg })
  }
}
