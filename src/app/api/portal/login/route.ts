export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getPartnerByUsername } from '@/lib/db/queries'
import { createSessionToken, SESSION_COOKIE } from '@/lib/session'

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const { username, password } = await req.json() as { username: string; password: string }

    if (!username?.trim() || !password) {
      return NextResponse.json({ error: 'Usuario y contraseña requeridos' }, { status: 400 })
    }

    const partner = getPartnerByUsername(username.trim())
    if (!partner) {
      // Constant-time comparison to prevent user enumeration
      await bcrypt.compare(password, '$2b$10$invalid.hash.to.prevent.timing')
      return NextResponse.json({ error: 'Credenciales incorrectas' }, { status: 401 })
    }

    const valid = await bcrypt.compare(password, partner.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'Credenciales incorrectas' }, { status: 401 })
    }

    const token = await createSessionToken({ partnerId: partner.id, username: partner.username })

    const res = NextResponse.json({ ok: true, displayName: partner.display_name })
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 8 * 60 * 60, // 8 hours
      path: '/',
    })
    return res
  } catch (err) {
    console.error('[portal/login]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
