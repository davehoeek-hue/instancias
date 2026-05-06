export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { getRequestById, updateRequestStatus } from '@/lib/db/queries'
import { sendEmail } from '@/lib/email'
import { rejectionEmail } from '@/lib/email/templates'

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { id, reason } = await req.json() as { id: number; reason: string }

    if (!reason?.trim()) {
      return NextResponse.json({ error: 'El motivo de rechazo es requerido' }, { status: 400 })
    }

    const request = getRequestById(id)
    if (!request) {
      return NextResponse.json({ error: 'Solicitud no encontrada' }, { status: 404 })
    }
    if (request.status !== 'pendiente') {
      return NextResponse.json({ error: 'Solo se pueden rechazar solicitudes pendientes' }, { status: 409 })
    }

    updateRequestStatus(id, 'rechazada', { rejection_reason: reason.trim() })

    const tpl = rejectionEmail({ ...request, rejection_reason: reason.trim() })
    await sendEmail({ to: request.access_email, ...tpl }).catch((err) => {
      console.error(`[reject] Failed to send rejection email for ${id}:`, err)
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[reject] Unexpected error:', err)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
