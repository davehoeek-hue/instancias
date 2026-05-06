import { getRequests } from '@/lib/db/queries'
import Link from 'next/link'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Panel de administración - Cegid YET' }

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pendiente: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  aprobada: { label: 'Aprobada', color: 'bg-blue-100 text-blue-800' },
  en_proceso: { label: 'En proceso', color: 'bg-indigo-100 text-indigo-800' },
  completada: { label: 'Completada', color: 'bg-green-100 text-green-800' },
  error: { label: 'Error', color: 'bg-red-100 text-red-800' },
  rechazada: { label: 'Rechazada', color: 'bg-gray-100 text-gray-600' },
}

export default function AdminPage() {
  const requests = getRequests()

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Solicitudes de alta — Cegid YET</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{requests.length} solicitudes</span>
          <Link
            href="/admin/partners"
            className="rounded-md bg-gray-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-700"
          >
            Gestionar partners
          </Link>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
          No hay solicitudes todavía.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Empresa</th>
                <th className="px-4 py-3 text-left">CIF/VAT</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Partner</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-left">Fecha</th>
                <th className="px-4 py-3 text-left"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.map((req) => {
                const s = STATUS_LABELS[req.status] ?? { label: req.status, color: 'bg-gray-100 text-gray-600' }
                return (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-gray-500">#{req.id}</td>
                    <td className="px-4 py-3 font-medium">{req.company_name}</td>
                    <td className="px-4 py-3 text-gray-600">{req.cif_vat}</td>
                    <td className="px-4 py-3 text-gray-600">{req.access_email}</td>
                    <td className="px-4 py-3">
                      {req.partner_username ? (
                        <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800">
                          {req.partner_username}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">Directo</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${s.color}`}>
                        {s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{req.created_at.slice(0, 10)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/${req.id}`} className="font-medium text-blue-600 hover:underline">
                        Ver
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
