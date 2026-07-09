import type { NextApiRequest, NextApiResponse } from 'next'
import { Readable } from 'stream'
import { stripe } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase'
import { adminDb, adminAuth } from '@/lib/firebase-admin'
import { getCourseBySlug } from '@/lib/courses'

export const config = { api: { bodyParser: false } }

async function buffer(req: NextApiRequest): Promise<Buffer> {
  const body = (req as unknown as { body?: unknown }).body
  if (typeof body === 'string') return Buffer.from(body)
  if (Buffer.isBuffer(body)) return body
  const chunks: Buffer[] = []
  for await (const chunk of req as unknown as Readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks)
}

async function notifyDiscord(message: string) {
  if (!process.env.DISCORD_WEBHOOK_URL) return
  await fetch(process.env.DISCORD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: message }),
  })
}

async function createClickUpTask(studentName: string) {
  if (!process.env.CLICKUP_LIST_ID || !process.env.CLICKUP_API_TOKEN) return
  const deadline = Date.now() + 24 * 60 * 60 * 1000
  const res = await fetch(`https://api.clickup.com/api/v2/list/${process.env.CLICKUP_LIST_ID}/task`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: process.env.CLICKUP_API_TOKEN ?? '',
    },
    body: JSON.stringify({
      name: `Boas-vindas: ${studentName}`,
      due_date: deadline,
      priority: 2,
    }),
  })
  if (!res.ok) {
    await notifyDiscord(`⚠️ Falha ao criar task ClickUp para ${studentName}`)
  }
}

async function logError(event: string, error: string) {
  await supabaseAdmin.from('error_logs').insert({ event, error })
  await notifyDiscord(`🔴 ${event}: ${error}`)
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()

  const sig = req.headers['stripe-signature'] as string
  const buf = await buffer(req)

  let event
  try {
    event = stripe.webhooks.constructEvent(buf.toString(), sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return res.status(400).json({ error: 'Assinatura inválida' })
  }

  // Idempotência: evento já processado
  const { data: existingEvent } = await supabaseAdmin
    .from('processed_stripe_events')
    .select('event_id')
    .eq('event_id', event.id)
    .maybeSingle()

  if (existingEvent) {
    return res.status(200).json({ received: true, duplicate: true })
  }

  if (event.type !== 'payment_intent.succeeded') {
    await supabaseAdmin.from('processed_stripe_events').insert({ event_id: event.id })
    return res.status(200).json({ received: true })
  }

  const pi = event.data.object as unknown as {
    id: string
    amount: number
    metadata: { customer_name: string; customer_email: string; course: string }
  }
  const { customer_name, customer_email, course } = pi.metadata

  if (!customer_name || !customer_email || !course) {
    return res.status(400).json({ error: 'Metadados obrigatórios ausentes' })
  }

  // Valida curso do catálogo (aceita slug legado)
  const catalogCourse = getCourseBySlug(course)
  const courseSlug = catalogCourse?.slug ?? course

  // Upsert student
  let studentId: string
  const { data: existing } = await supabaseAdmin
    .from('students')
    .select('id')
    .eq('email', customer_email)
    .maybeSingle()

  if (existing) {
    studentId = existing.id
  } else {
    const { data: newStudent, error } = await supabaseAdmin
      .from('students')
      .insert({ email: customer_email, name: customer_name })
      .select('id')
      .single()
    if (error || !newStudent) {
      await logError(event.type, error?.message ?? 'Falha ao criar student')
      return res.status(500).json({ error: 'Erro interno' })
    }
    studentId = newStudent.id
  }

  // Enrollment — skip se já matriculado neste curso
  const { data: existingEnroll } = await supabaseAdmin
    .from('enrollments')
    .select('id')
    .eq('student_id', studentId)
    .eq('course', courseSlug)
    .maybeSingle()

  if (!existingEnroll) {
    const { error: enrollError } = await supabaseAdmin
      .from('enrollments')
      .insert({ student_id: studentId, course: courseSlug, status: 'active' })
    if (enrollError) {
      // Conflito de unique = race condition — trata como ok
      if (enrollError.code !== '23505') {
        await logError(event.type, enrollError.message)
        return res.status(500).json({ error: 'Erro interno' })
      }
    }
  }

  // Payment — unique em stripe_payment_id
  const { error: paymentError } = await supabaseAdmin.from('payments').insert({
    student_id: studentId,
    stripe_payment_id: pi.id,
    amount: pi.amount / 100,
    status: 'succeeded',
  })
  if (paymentError && paymentError.code !== '23505') {
    await logError(event.type, paymentError.message)
    return res.status(500).json({ error: 'Erro interno' })
  }

  // Firebase Auth
  let firebaseUid: string
  try {
    const existingUser = await adminAuth.getUserByEmail(customer_email).catch(() => null)
    if (existingUser) {
      firebaseUid = existingUser.uid
    } else {
      const newUser = await adminAuth.createUser({
        email: customer_email,
        displayName: customer_name,
      })
      firebaseUid = newUser.uid
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    await logError(event.type, msg)
    return res.status(500).json({ error: 'Erro interno' })
  }

  // Firestore — merge enrollments array + access
  try {
    const userRef = adminDb.collection('users').doc(firebaseUid)
    const snap = await userRef.get()
    const prevCourses: string[] = snap.exists ? (snap.data()?.enrolled_courses ?? []) : []
    const enrolled_courses = prevCourses.includes(courseSlug)
      ? prevCourses
      : [...prevCourses, courseSlug]

    await userRef.set(
      {
        uid: firebaseUid,
        email: customer_email,
        name: customer_name,
        access_enabled: true,
        role: snap.exists ? (snap.data()?.role ?? 'student') : 'student',
        supabase_id: studentId,
        enrolled_courses,
      },
      { merge: true }
    )
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    await logError(event.type, msg)
    return res.status(500).json({ error: 'Erro interno' })
  }

  // Email de primeiro acesso
  await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: 'PASSWORD_RESET', email: customer_email }),
    }
  ).catch(() => {})

  createClickUpTask(customer_name).catch(() => {})

  // Marca evento como processado
  await supabaseAdmin.from('processed_stripe_events').insert({ event_id: event.id })

  return res.status(200).json({ received: true })
}
