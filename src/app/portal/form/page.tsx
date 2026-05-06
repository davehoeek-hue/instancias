import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifySessionToken, SESSION_COOKIE } from '@/lib/session'
import { getPartnerStats } from '@/lib/db/queries'
import OnboardingForm from '@/components/form/OnboardingForm'
import LogoutButton from '@/components/portal/LogoutButton'

export const metadata = { title: 'Nueva solicitud de alta - Portal Partners' }

export default async function PortalFormPage() {
  const cookieStore = cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) redirect('/portal')

  const payload = await verifySessionToken(token)
  if (!payload) redirect('/portal')

  const stats = getPartnerStats(payload.partnerId)
  const atLimit = stats ? stats.remaining <= 0 : false

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Nueva solicitud de alta</h1>
          <p className="mt-1 text-sm text-gray-500">
            Bienvenido, <span className="font-medium text-gray-700">{stats?.display_name ?? payload.username}</span>
          </p>
        </div>
        <LogoutButton />
      </div>

      {/* Partner quota */}
      {stats && (
        <div className={`mb-6 rounded-lg border p-4 text-sm ${atLimit ? 'border-red-200 bg-red-50' : 'border-blue-100 bg-blue-50'}`}>
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-700">Empresas contratadas</span>
            <span className={`font-bold ${atLimit ? 'text-red-600' : 'text-blue-700'}`}>
              {stats.completed_count} / {stats.company_limit}
            </span>
          </div>
          {atLimit && (
            <p className="mt-2 text-red-600">
              Ha alcanzado el límite de empresas contratadas. Contacte con soporte para ampliar su cuota.
            </p>
          )}
          {!atLimit && (
            <p className="mt-1 text-blue-600">
              Puede dar de alta {stats.remaining} empresa{stats.remaining !== 1 ? 's' : ''} más.
            </p>
          )}
        </div>
      )}

      {atLimit ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
          No puede enviar nuevas solicitudes hasta que amplíe su límite.
        </div>
      ) : (
        <OnboardingForm />
      )}
    </main>
  )
}
