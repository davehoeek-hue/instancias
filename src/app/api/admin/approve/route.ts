export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { getRequestById, updateRequestStatus } from '@/lib/db/queries'
import { headers } from 'next/headers'

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { id } = await req.json() as { id: number }

    const request = getRequestById(id)
    if (!request) {
      return NextResponse.json({ error: 'Solicitud no encontrada' }, { status: 404 })
    }
    if (request.status !== 'pendiente') {
      return NextResponse.json({ error: 'Solo se pueden aprobar solicitudes pendientes' }, { status: 409 })
    }

    // Resolve approver from Basic Auth header
    const authHeader = req.headers.get('authorization') ?? ''
    let approver = 'admin'
    if (authHeader.startsWith('Basic ')) {
      const decoded = Buffer.from(authHeader.slice(6), 'base64').toString('utf-8')
      approver = decoded.split(':')[0] ?? 'admin'
    }

    updateRequestStatus(id, 'aprobada', {
      approved_by: approver,
      approved_at: new Date().toISOString(),
    })

    // Fire-and-forget: trigger the orchestration without awaiting
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? `http://localhost:${process.env.PORT ?? 3000}`
    void fetch(`${baseUrl}/api/internal/orchestrate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-token': process.env.INTERNAL_SECRET ?? '',
      },
      body: JSON.stringify({ id }),
    }).catch((err) => {
      console.error(`[approve] Failed to trigger orchestration for ${id}:`, err)
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[approve] Unexpected error:', err)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
