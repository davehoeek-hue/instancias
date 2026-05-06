import type { CegidInstanceResponse, CegidTokenResponse } from './types'
import type { RequestRow } from '@/lib/db/queries'

const SANDBOX_TOKEN_URL = 'https://sandbox.id.cegid.cloud/connect/token'
const SANDBOX_SRS_BASE = 'https://sandbox-srs.cs.cegid.cloud/api/v2.0'
const SANDBOX_APPS_BASE = 'https://sandbox-apps.cs.cegid.cloud/api/v3.0'
const SANDBOX_SMGR_BASE = 'https://sandbox-smgr-api.cs.cegid.cloud/api/v2'

async function checkResponse(res: Response, context: string): Promise<unknown> {
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`${context}: HTTP ${res.status} - ${body}`)
  }
  const ct = res.headers.get('content-type') ?? ''
  if (ct.includes('application/json')) return res.json()
  return res.text()
}

export async function getAdminToken(): Promise<string> {
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: process.env.CEGID_CLIENT_ID!,
    client_secret: process.env.CEGID_CLIENT_SECRET!,
  })
  const res = await fetch(SANDBOX_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const data = (await checkResponse(res, 'getAdminToken')) as CegidTokenResponse
  return data.access_token
}

export async function createInstance(
  adminToken: string,
  req: RequestRow
): Promise<CegidInstanceResponse> {
  const slug = req.company_name.replace(/\s+/g, '')
  const body = {
    credentialInfo: { name: slug },
    id: `${slug}_ID`,
    name: req.company_name,
    description: `Alta automática - ID ${req.id}`,
    solutionDefinitionId: 'invoice-manager-int',
    customerInfo: {
      vatNumber: req.cif_vat,
      email: req.access_email,
      name: req.company_name,
    },
  }
  const res = await fetch(`${SANDBOX_SRS_BASE}/solution/instances`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  return (await checkResponse(res, 'createInstance')) as CegidInstanceResponse
}

export async function getInstance(
  adminToken: string,
  companyId: string
): Promise<CegidInstanceResponse> {
  const res = await fetch(`${SANDBOX_SRS_BASE}/solution/instances/${companyId}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  })
  return (await checkResponse(res, 'getInstance')) as CegidInstanceResponse
}

export async function createInstanceSecret(
  adminToken: string,
  companyId: string,
  credentialId: string
): Promise<void> {
  const res = await fetch(
    `${SANDBOX_SRS_BASE}/solution/instances/${companyId}/credentials/${credentialId}/secrets`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: 'SUPER-2' }),
    }
  )
  await checkResponse(res, 'createInstanceSecret')
}

export async function getInstanceSecrets(
  adminToken: string,
  companyId: string,
  credentialId: string
): Promise<unknown> {
  const res = await fetch(
    `${SANDBOX_SRS_BASE}/solution/instances/${companyId}/credentials/${credentialId}/secrets`,
    { headers: { Authorization: `Bearer ${adminToken}` } }
  )
  return checkResponse(res, 'getInstanceSecrets')
}

export async function getClientToken(
  credentialId: string,
  credentialSecret: string
): Promise<string> {
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: credentialId,
    client_secret: credentialSecret,
  })
  const res = await fetch(SANDBOX_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const data = (await checkResponse(res, 'getClientToken')) as CegidTokenResponse
  return data.access_token
}

export async function createCompany(
  clientToken: string,
  workspace: string,
  organization: string,
  appinstanceImgr: string,
  req: RequestRow
): Promise<void> {
  const slug = req.company_name.replace(/\s+/g, '')
  const properties: Array<{ name: string; value: string }> = [
    { name: 'PersonType', value: req.person_type },
    { name: 'Address', value: req.address },
    { name: 'Province', value: req.province },
    { name: 'PostalCode', value: req.postal_code },
    { name: 'ResidenceType', value: 'R' },
    { name: 'EinvoicingEmail', value: req.billing_email },
  ]

  if (req.person_type === 'F') {
    const parts = req.legal_rep_name.trim().split(/\s+/)
    const firstName = parts[0] ?? ''
    const firstSurname = parts[1] ?? ''
    const secondSurname = parts.slice(2).join(' ') || ''
    properties.push(
      { name: 'IndividualPersonName', value: firstName },
      { name: 'IndividualPersonFirstSurname', value: firstSurname },
      { name: 'IndividualPersonSecondSurname', value: secondSurname }
    )
  }

  const body = {
    key: `${slug}.KEY`,
    name: req.company_name,
    vatNumber: req.cif_vat,
    properties,
  }

  const res = await fetch(
    `${SANDBOX_APPS_BASE}/${workspace}/${organization}/${appinstanceImgr}/companies`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clientToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  )
  await checkResponse(res, 'createCompany')
}

export async function configureSignatureProvider(
  clientToken: string,
  workspace: string,
  organization: string,
  appinstanceSmgr: string
): Promise<void> {
  const res = await fetch(
    `${SANDBOX_SMGR_BASE}/${workspace}/${organization}/${appinstanceSmgr}/configurations/otp`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clientToken}`,
        'Content-Type': 'application/json',
        'x-Provider-Environment': 'Testing',
      },
      body: JSON.stringify({ providerType: 0 }),
    }
  )
  await checkResponse(res, 'configureSignatureProvider')
}

export async function sendConsent(
  clientToken: string,
  workspace: string,
  organization: string,
  appinstanceSmgr: string,
  req: RequestRow
): Promise<void> {
  const slug = req.company_name.replace(/\s+/g, '')
  const parts = req.legal_rep_name.trim().split(/\s+/)

  const body = {
    operationTypes: [0, 1, 2],
    companyKey: `${slug}.KEY`,
    territorialScope: 'ESTATE - VERIFACTU',
    email: req.signer_email,
    phoneNumber: req.signer_phone,
    documentData: {
      signerName: req.legal_rep_name,
      signerDni: req.legal_rep_dni,
      signerAddress: req.legal_rep_address ?? req.address,
      companyName: req.company_name,
      companyVat: req.cif_vat,
      companyAddress: req.address,
      firstName: parts[0] ?? '',
      firstSurname: parts[1] ?? '',
      secondSurname: parts.slice(2).join(' ') || '',
    },
    isOfficer: false,
  }

  const res = await fetch(
    `${SANDBOX_SMGR_BASE}/${workspace}/${organization}/${appinstanceSmgr}/consents`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clientToken}`,
        'Content-Type': 'application/json',
        'X-Provider-Environment': 'Testing',
      },
      body: JSON.stringify(body),
    }
  )
  await checkResponse(res, 'sendConsent')
}

export async function getConsents(
  clientToken: string,
  workspace: string,
  organization: string,
  appinstanceSmgr: string
): Promise<unknown> {
  const res = await fetch(
    `${SANDBOX_SMGR_BASE}/${workspace}/${organization}/${appinstanceSmgr}/consents`,
    {
      headers: {
        Authorization: `Bearer ${clientToken}`,
        'X-Provider-Environment': 'Testing',
      },
    }
  )
  return checkResponse(res, 'getConsents')
}
