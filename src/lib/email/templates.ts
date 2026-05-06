import type { RequestRow } from '@/lib/db/queries'

export function newRequestNotification(req: RequestRow): { subject: string; text: string; html: string } {
  const subject = `[Cegid YET] Nueva solicitud de alta #${req.id}`
  const text = `
Nueva solicitud de alta recibida.

ID interno: ${req.id}
Empresa: ${req.company_name}
CIF/VAT: ${req.cif_vat}
Email acceso: ${req.access_email}
Fecha: ${req.created_at}

Accede al panel de administración para revisar y aprobar/rechazar la solicitud.
  `.trim()

  const html = `
<h2>Nueva solicitud de alta en Cegid YET</h2>
<table border="1" cellpadding="6" cellspacing="0">
  <tr><th>ID</th><td>${req.id}</td></tr>
  <tr><th>Empresa</th><td>${escape(req.company_name)}</td></tr>
  <tr><th>CIF/VAT</th><td>${escape(req.cif_vat)}</td></tr>
  <tr><th>Email acceso</th><td>${escape(req.access_email)}</td></tr>
  <tr><th>Fecha solicitud</th><td>${req.created_at}</td></tr>
</table>
<p>Accede al <a href="${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/admin/${req.id}">panel de administración</a> para revisar la solicitud.</p>
  `.trim()

  return { subject, text, html }
}

export function rejectionEmail(req: RequestRow): { subject: string; text: string; html: string } {
  const subject = `[Cegid YET] Su solicitud de alta ha sido rechazada`
  const text = `
Estimado/a ${req.legal_rep_name},

Su solicitud de alta en Cegid YET para la empresa ${req.company_name} ha sido rechazada.

Motivo: ${req.rejection_reason ?? 'No especificado'}

Si tiene alguna duda, contacte con nuestro equipo de soporte.
  `.trim()

  const html = `
<h2>Solicitud de alta rechazada</h2>
<p>Estimado/a <strong>${escape(req.legal_rep_name)}</strong>,</p>
<p>Su solicitud de alta en Cegid YET para la empresa <strong>${escape(req.company_name)}</strong> ha sido rechazada.</p>
<p><strong>Motivo:</strong> ${escape(req.rejection_reason ?? 'No especificado')}</p>
<p>Si tiene alguna duda, contacte con nuestro equipo de soporte.</p>
  `.trim()

  return { subject, text, html }
}

export function completionEmail(req: RequestRow): { subject: string; text: string; html: string } {
  const subject = `[Cegid YET] Su alta ha sido completada`
  const text = `
Estimado/a ${req.legal_rep_name},

Su alta en Cegid YET para la empresa ${req.company_name} ha sido completada correctamente.

Recibirá próximamente las instrucciones de acceso en ${req.access_email}.

Gracias por confiar en nosotros.
  `.trim()

  const html = `
<h2>Alta completada en Cegid YET</h2>
<p>Estimado/a <strong>${escape(req.legal_rep_name)}</strong>,</p>
<p>Su alta en Cegid YET para la empresa <strong>${escape(req.company_name)}</strong> ha sido completada correctamente.</p>
<p>Recibirá próximamente las instrucciones de acceso en <strong>${escape(req.access_email)}</strong>.</p>
<p>Gracias por confiar en nosotros.</p>
  `.trim()

  return { subject, text, html }
}

export function errorNotificationEmail(req: RequestRow): { subject: string; text: string; html: string } {
  const subject = `[Cegid YET] Error en proceso de alta - ID #${req.id}`
  const text = `
ERROR en proceso de alta.

ID interno: ${req.id}
Paso fallido: ${req.error_step ?? 'desconocido'}
Error: ${req.error_message ?? 'sin detalles'}

Revisar el panel de administración para más información.
  `.trim()

  const html = `
<h2>Error en proceso de alta Cegid YET</h2>
<table border="1" cellpadding="6" cellspacing="0">
  <tr><th>ID</th><td>${req.id}</td></tr>
  <tr><th>Paso fallido</th><td>${req.error_step ?? 'desconocido'}</td></tr>
  <tr><th>Error</th><td>${escape(req.error_message ?? 'sin detalles')}</td></tr>
</table>
<p>Accede al <a href="${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/admin/${req.id}">panel de administración</a> para más detalles.</p>
  `.trim()

  return { subject, text, html }
}

function escape(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
