export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { getRequestById, updateRequestStatus } from '@/lib/db/queries'
import { runOrchestration } from '@/lib/cegid/orchestrator'
import { sendEmail } from '@/lib/email'
import { completionEmail, errorNotificationEmail } from '@/lib/email/templates'

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Guard: only internal callers with the shared secret
  const token = req.headers.get('x-internal-token')
  if (!token || token !== process.env.INTERNAL_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await req.json() as { id: number }

  const request = getRequestById(id)
  if (!request) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  updateRequestStatus(id, 'en_proceso')

  // Run orchestration asynchronously so the response is returned immediately
  // (the caller already fire-and-forget, but we still return 202 promptly)
  setImmediate(async () => {
    try {
      await runOrchestration(request)

      const updated = getRequestById(id)!
      const tpl = completionEmail(updated)
      await sendEmail({ to: updated.access_email, ...tpl }).catch((err) => {
        console.error(`[orchestrate] Failed to send completion email for ${id}:`, err)
      })
    } catch {
      const failed = getRequestById(id)!
      const support = process.env.SUPPORT_EMAIL
      if (support) {
        const tpl = errorNotificationEmail(failed)
        await sendEmail({ to: support, ...tpl }).catch((err) => {
          console.error(`[orchestrate] Failed to send error email for ${id}:`, err)
        })
      }
    }
  })

  return NextResponse.json({ ok: true, message: 'Orchestration started' }, { status: 202 })
}
