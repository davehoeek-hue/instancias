import db from './index'

// ─── Requests ────────────────────────────────────────────────────────────────

export interface RequestRow {
  id: number
  company_name: string
  cif_vat: string
  person_type: 'J' | 'F'
  access_email: string
  billing_email: string
  address: string
  province: string
  postal_code: string
  signer_email: string
  signer_phone: string
  legal_rep_name: string
  legal_rep_dni: string
  legal_rep_address: string | null
  status: 'pendiente' | 'aprobada' | 'en_proceso' | 'completada' | 'error' | 'rechazada'
  error_step: number | null
  error_message: string | null
  rejection_reason: string | null
  approved_by: string | null
  approved_at: string | null
  cegid_company_id: string | null
  cegid_credential_id: string | null
  partner_id: number | null
  created_at: string
  updated_at: string
}

export interface RequestWithPartner extends RequestRow {
  partner_username: string | null
  partner_display_name: string | null
}

export interface ProcessLogRow {
  id: number
  request_id: number
  step: number
  step_name: string
  status: 'success' | 'error' | 'pending'
  message: string | null
  created_at: string
}

export interface CreateRequestInput {
  company_name: string
  cif_vat: string
  person_type: 'J' | 'F'
  access_email: string
  billing_email: string
  address: string
  province: string
  postal_code: string
  signer_email: string
  signer_phone: string
  legal_rep_name: string
  legal_rep_dni: string
  legal_rep_address?: string
  partner_id?: number | null
}

export function createRequest(input: CreateRequestInput): RequestRow {
  const stmt = db.prepare(`
    INSERT INTO requests (
      company_name, cif_vat, person_type, access_email, billing_email,
      address, province, postal_code, signer_email, signer_phone,
      legal_rep_name, legal_rep_dni, legal_rep_address, partner_id
    ) VALUES (
      @company_name, @cif_vat, @person_type, @access_email, @billing_email,
      @address, @province, @postal_code, @signer_email, @signer_phone,
      @legal_rep_name, @legal_rep_dni, @legal_rep_address, @partner_id
    )
  `)
  const result = stmt.run({
    ...input,
    legal_rep_address: input.legal_rep_address ?? null,
    partner_id: input.partner_id ?? null,
  })
  return getRequestById(result.lastInsertRowid as number)!
}

export function getRequests(): RequestWithPartner[] {
  return db.prepare(`
    SELECT r.*, p.username AS partner_username, p.display_name AS partner_display_name
    FROM requests r
    LEFT JOIN partners p ON r.partner_id = p.id
    ORDER BY r.created_at DESC
  `).all() as RequestWithPartner[]
}

export function getRequestById(id: number): RequestRow | undefined {
  return db.prepare('SELECT * FROM requests WHERE id = ?').get(id) as RequestRow | undefined
}

export function getRequestWithPartner(id: number): RequestWithPartner | undefined {
  return db.prepare(`
    SELECT r.*, p.username AS partner_username, p.display_name AS partner_display_name
    FROM requests r
    LEFT JOIN partners p ON r.partner_id = p.id
    WHERE r.id = ?
  `).get(id) as RequestWithPartner | undefined
}

export function updateRequestStatus(
  id: number,
  status: RequestRow['status'],
  extra?: Partial<Pick<RequestRow, 'error_step' | 'error_message' | 'approved_by' | 'approved_at' | 'rejection_reason' | 'cegid_company_id' | 'cegid_credential_id'>>
): void {
  const fields: string[] = ['status = @status', "updated_at = datetime('now')"]
  const params: Record<string, unknown> = { id, status }

  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined) {
        fields.push(`${k} = @${k}`)
        params[k] = v
      }
    }
  }

  db.prepare(`UPDATE requests SET ${fields.join(', ')} WHERE id = @id`).run(params)
}

export function createProcessLog(
  request_id: number,
  step: number,
  step_name: string,
  status: 'success' | 'error' | 'pending',
  message?: string
): void {
  db.prepare(`
    INSERT INTO process_logs (request_id, step, step_name, status, message)
    VALUES (@request_id, @step, @step_name, @status, @message)
  `).run({ request_id, step, step_name, status, message: message ?? null })
}

export function getProcessLogs(request_id: number): ProcessLogRow[] {
  return db.prepare(`
    SELECT * FROM process_logs WHERE request_id = ? ORDER BY step ASC
  `).all(request_id) as ProcessLogRow[]
}

// ─── Partners ─────────────────────────────────────────────────────────────────

export interface PartnerRow {
  id: number
  username: string
  password_hash: string
  display_name: string
  company_limit: number
  created_at: string
}

export interface PartnerStats extends Omit<PartnerRow, 'password_hash'> {
  completed_count: number
  remaining: number
}

export function createPartner(
  username: string,
  password_hash: string,
  display_name: string,
  company_limit: number
): PartnerRow {
  const result = db.prepare(`
    INSERT INTO partners (username, password_hash, display_name, company_limit)
    VALUES (@username, @password_hash, @display_name, @company_limit)
  `).run({ username, password_hash, display_name, company_limit })
  return getPartnerById(result.lastInsertRowid as number)!
}

export function getPartnerById(id: number): PartnerRow | undefined {
  return db.prepare('SELECT * FROM partners WHERE id = ?').get(id) as PartnerRow | undefined
}

export function getPartnerByUsername(username: string): PartnerRow | undefined {
  return db.prepare('SELECT * FROM partners WHERE username = ?').get(username) as PartnerRow | undefined
}

export function getPartnersWithStats(): PartnerStats[] {
  return db.prepare(`
    SELECT
      p.id, p.username, p.display_name, p.company_limit, p.created_at,
      COUNT(CASE WHEN r.status = 'completada' THEN 1 END) AS completed_count,
      MAX(0, p.company_limit - COUNT(CASE WHEN r.status = 'completada' THEN 1 END)) AS remaining
    FROM partners p
    LEFT JOIN requests r ON r.partner_id = p.id
    GROUP BY p.id
    ORDER BY p.created_at DESC
  `).all() as PartnerStats[]
}

export function getPartnerStats(partner_id: number): PartnerStats | undefined {
  return db.prepare(`
    SELECT
      p.id, p.username, p.display_name, p.company_limit, p.created_at,
      COUNT(CASE WHEN r.status = 'completada' THEN 1 END) AS completed_count,
      MAX(0, p.company_limit - COUNT(CASE WHEN r.status = 'completada' THEN 1 END)) AS remaining
    FROM partners p
    LEFT JOIN requests r ON r.partner_id = p.id
    WHERE p.id = ?
    GROUP BY p.id
  `).get(partner_id) as PartnerStats | undefined
}
