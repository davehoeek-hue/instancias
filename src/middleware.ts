import { NextRequest, NextResponse } from 'next/server'
import { verifySessionToken, SESSION_COOKIE } from './lib/session'

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/portal/form/:path*'],
}

export async function middleware(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl

  // ── Partner portal: session cookie required ──
  if (pathname.startsWith('/portal/form')) {
    const token = req.cookies.get(SESSION_COOKIE)?.value
    if (!token) return NextResponse.redirect(new URL('/portal', req.url))
    const payload = await verifySessionToken(token)
    if (!payload) {
      const res = NextResponse.redirect(new URL('/portal', req.url))
      res.cookies.delete(SESSION_COOKIE)
      return res
    }
    return NextResponse.next()
  }

  // ── Admin panel: HTTP Basic Auth ──
  const authHeader = req.headers.get('authorization') ?? ''
  if (authHeader.startsWith('Basic ')) {
    const encoded = authHeader.slice(6)
    const decoded = Buffer.from(encoded, 'base64').toString('utf-8')
    const [user, ...rest] = decoded.split(':')
    const pass = rest.join(':')
    if (user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASSWORD) {
      return NextResponse.next()
    }
  }

  return new NextResponse('Unauthorized', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Cegid YET Admin"' },
  })
}
