import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifySessionToken, SESSION_COOKIE } from '@/lib/session'
import LoginForm from '@/components/portal/LoginForm'

export const metadata = { title: 'Portal Partners - Cegid YET' }

export default async function PortalPage() {
  // Redirect to form if already logged in
  const cookieStore = cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (token) {
    const payload = await verifySessionToken(token)
    if (payload) redirect('/portal/form')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Portal Partners</h1>
          <p className="mt-2 text-sm text-gray-500">Cegid YET — Área de partners</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
          <LoginForm />
        </div>
      </div>
    </main>
  )
}
