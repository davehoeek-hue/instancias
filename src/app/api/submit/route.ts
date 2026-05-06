export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { onboardingSchema } from '@/lib/validation'
import { createRequest } from '@/lib/db/queries'
import { sendEmail } from '@/lib/email'
import { newRequestNotification } from '@/lib/email/templates'
import { verifySessionToken, SESSION_COOKIE } from '@/lib/session'

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json()
    const parsed = onboardingSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    // Extract partner from session cookie if present
    let partnerId: number | null = null
    const sessionToken = req.cookies.get(SESSION_COOKIE)?.value
    if (sessionToken) {
      const session = await verifySessionToken(sessionToken)
      if (session) partnerId = session.partnerId
    }

    const request = createRequest({ ...parsed.data, partner_id: partnerId })

    const support = process.env.SUPPORT_EMAIL
    if (support) {
      const tpl = newRequestNotification(request)
      await sendEmail({ to: support, ...tpl }).catch((err) => {
        console.error(`[email] Failed to notify support for request ${request.id}:`, err)
      })
    }

    return NextResponse.json({ ok: true, id: request.id }, { status: 201 })
  } catch (err) {
    console.error('[submit] Unexpected error:', err)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
