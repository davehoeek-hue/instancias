import { getPartnersWithStats } from '@/lib/db/queries'
import Link from 'next/link'
import CreatePartnerForm from '@/components/admin/CreatePartnerForm'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Partners - Admin Cegid YET' }

export default function PartnersPage() {
  const partners = getPartnersWithStats()

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700">
          &larr; Volver al listado
        </Link>
      </div>

      <h1 className="mb-6 text-xl font-bold text-gray-900">Gestión de partners</h1>

      {/* Partners table */}
      {partners.length === 0 ? (
        <div className="mb-6 rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
          No hay partners creados todavía.
        </div>
      ) : (
        <div className="mb-8 overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Usuario</th>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-right">Límite</th>
                <th className="px-4 py-3 text-right">Completadas</th>
                <th className="px-4 py-3 text-right">Disponibles</th>
                <th className="px-4 py-3 text-left">Alta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {partners.map((p) => {
                const pct = p.company_limit > 0 ? (p.completed_count / p.company_limit) * 100 : 0
                const overLimit = p.remaining <= 0
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-medium text-purple-700">{p.username}</td>
                    <td className="px-4 py-3 text-gray-800">{p.display_name}</td>
                    <td className="px-4 py-3 text-right">{p.company_limit}</td>
                    <td className="px-4 py-3 text-right font-medium">{p.completed_count}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-bold ${overLimit ? 'text-red-600' : 'text-green-700'}`}>
                        {p.remaining}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{p.created_at.slice(0, 10)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create partner */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-800">Crear nuevo partner</h2>
        <CreatePartnerForm />
      </div>
    </main>
  )
}
