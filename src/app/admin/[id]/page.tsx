import { getRequestWithPartner, getPartnerStats, getProcessLogs } from '@/lib/db/queries'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ApproveRejectButtons from '@/components/admin/ApproveRejectButtons'

export const dynamic = 'force-dynamic'

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pendiente: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  aprobada: { label: 'Aprobada', color: 'bg-blue-100 text-blue-800' },
  en_proceso: { label: 'En proceso', color: 'bg-indigo-100 text-indigo-800' },
  completada: { label: 'Completada', color: 'bg-green-100 text-green-800' },
  error: { label: 'Error', color: 'bg-red-100 text-red-800' },
  rechazada: { label: 'Rechazada', color: 'bg-gray-100 text-gray-600' },
}

const STEP_LABELS: Record<string, string> = {
  get_admin_token: '1. Obtener token admin',
  create_instance: '2. Crear instancia',
  verify_instance: '3. Verificar instancia',
  create_instance_secret: '4. Crear secret de instancia',
  verify_secrets: '5. Verificar secrets',
  get_client_token: '6. Obtener token cliente',
  create_company: '7. Crear empresa',
  configure_signature_provider: '8. Configurar proveedor firma',
  send_consent: '9. Enviar consentimiento',
  verify_consents: '10. Verificar consentimientos',
}

export default async function RequestDetailPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10)
  if (isNaN(id)) notFound()

  const req = getRequestWithPartner(id)
  if (!req) notFound()

  const partnerStats = req.partner_id ? getPartnerStats(req.partner_id) : null
  const logs = getProcessLogs(id)
  const s = STATUS_LABELS[req.status] ?? { label: req.status, color: 'bg-gray-100 text-gray-600' }
  const canAct = req.status === 'pendiente'

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700">
          &larr; Volver al listado
        </Link>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">
          Solicitud #{req.id} — {req.company_name}
        </h1>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${s.color}`}>{s.label}</span>
      </div>

      {/* Partner info */}
      {req.partner_username && partnerStats && (
        <section className="mb-4 rounded-lg border border-purple-100 bg-purple-50 p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-purple-600">Partner</h2>
          <dl className="grid grid-cols-3 gap-x-6 gap-y-2 text-sm">
            <Row label="Usuario" value={req.partner_username} />
            <Row label="Nombre" value={req.partner_display_name ?? ''} />
            <Row
              label="Empresas dadas de alta"
              value={`${partnerStats.completed_count} / ${partnerStats.company_limit} (${partnerStats.remaining} disponibles)`}
            />
          </dl>
        </section>
      )}

      {/* Company data */}
      <section className="mb-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Datos empresa</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <Row label="Empresa" value={req.company_name} />
          <Row label="CIF/VAT" value={req.cif_vat} />
          <Row label="Tipo persona" value={req.person_type === 'J' ? 'Jurídica' : 'Física'} />
          <Row label="Email acceso" value={req.access_email} />
          <Row label="Email facturación" value={req.billing_email} />
          <Row label="Dirección" value={req.address} />
          <Row label="Provincia" value={req.province} />
          <Row label="Código postal" value={req.postal_code} />
        </dl>
      </section>

      {/* Signer */}
      <section className="mb-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Firmante DocuSign</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <Row label="Email firmante" value={req.signer_email} />
          <Row label="Teléfono firmante" value={req.signer_phone} />
        </dl>
      </section>

      {/* Legal rep */}
      <section className="mb-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Representante legal</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <Row label="Nombre" value={req.legal_rep_name} />
          <Row label="DNI/NIE" value={req.legal_rep_dni} />
          {req.legal_rep_address && <Row label="Dirección rep." value={req.legal_rep_address} />}
        </dl>
      </section>

      {/* Process info */}
      {(req.approved_by || req.cegid_company_id || req.error_message) && (
        <section className="mb-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Estado proceso</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {req.approved_by && <Row label="Aprobado por" value={req.approved_by} />}
            {req.approved_at && <Row label="Aprobado el" value={req.approved_at.slice(0, 19).replace('T', ' ')} />}
            {req.cegid_company_id && <Row label="Cegid Company ID" value={req.cegid_company_id} />}
            {req.cegid_credential_id && <Row label="Cegid Credential ID" value={req.cegid_credential_id} />}
            {req.error_step != null && <Row label="Paso con error" value={String(req.error_step)} />}
            {req.error_message && (
              <div className="col-span-2">
                <dt className="text-gray-500">Mensaje de error</dt>
                <dd className="mt-0.5 rounded bg-red-50 px-2 py-1 font-mono text-xs text-red-700">
                  {req.error_message}
                </dd>
              </div>
            )}
            {req.rejection_reason && (
              <div className="col-span-2">
                <dt className="text-gray-500">Motivo de rechazo</dt>
                <dd className="mt-0.5 text-gray-800">{req.rejection_reason}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {/* Process logs */}
      {logs.length > 0 && (
        <section className="mb-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Logs del proceso</h2>
          <ol className="space-y-1.5">
            {logs.map((log) => (
              <li key={log.id} className="flex items-start gap-3 text-xs">
                <span
                  className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                    log.status === 'success'
                      ? 'bg-green-500'
                      : log.status === 'error'
                      ? 'bg-red-500'
                      : 'bg-yellow-400'
                  }`}
                />
                <span className="font-medium text-gray-700">
                  {STEP_LABELS[log.step_name] ?? log.step_name}
                </span>
                {log.status === 'error' && log.message && (
                  <span className="text-red-600 font-mono">{log.message}</span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Actions */}
      {canAct && (
        <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">Acciones</h2>
          <ApproveRejectButtons requestId={req.id} />
        </section>
      )}
    </main>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-medium text-gray-900">{value}</dd>
    </div>
  )
}
