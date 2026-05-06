export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { createPartner, getPartnersWithStats } from '@/lib/db/queries'

export async function GET(): Promise<NextResponse> {
  const partners = getPartnersWithStats()
  return NextResponse.json(partners)
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { username, password, display_name, company_limit } =
      await req.json() as {
        username: string
        password: string
        display_name: string
        company_limit: number
      }

    if (!username?.trim() || !password || !display_name?.trim()) {
      return NextResponse.json({ error: 'Campos requeridos: username, password, display_name' }, { status: 400 })
    }
    if (!company_limit || company_limit < 1) {
      return NextResponse.json({ error: 'company_limit debe ser >= 1' }, { status: 400 })
    }

    const hash = await bcrypt.hash(password, 10)
    const partner = createPartner(username.trim(), hash, display_name.trim(), company_limit)

    // Never return the hash
    const { password_hash: _, ...safe } = partner
    return NextResponse.json(safe, { status: 201 })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : ''
    if (msg.includes('UNIQUE')) {
      return NextResponse.json({ error: 'Ese nombre de usuario ya existe' }, { status: 409 })
    }
    console.error('[admin/partners POST]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
