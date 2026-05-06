import type { RequestRow } from '@/lib/db/queries'
import { createProcessLog, updateRequestStatus } from '@/lib/db/queries'
import {
  getAdminToken,
  createInstance,
  getInstance,
  createInstanceSecret,
  getInstanceSecrets,
  getClientToken,
  createCompany,
  configureSignatureProvider,
  sendConsent,
  getConsents,
} from './client'

interface StepDef {
  step: number
  name: string
  run: () => Promise<void>
}

export async function runOrchestration(req: RequestRow): Promise<void> {
  // Mutable context — secrets live only in this function scope, never persisted
  let adminToken = ''
  let companyId = ''
  let credentialId = ''
  let credentialSecret = ''
  let workspace = ''
  let organization = ''
  let appinstanceImgr = ''
  let appinstanceSmgr = ''
  let clientToken = ''

  const steps: StepDef[] = [
    {
      step: 1,
      name: 'get_admin_token',
      run: async () => {
        adminToken = await getAdminToken()
      },
    },
    {
      step: 2,
      name: 'create_instance',
      run: async () => {
        const instance = await createInstance(adminToken, req)
        companyId = instance.id
        credentialId = instance.credentialInfo.id
        credentialSecret = instance.credentialInfo.secret
        workspace = instance.serviceLocation.workspaceKey
        organization = instance.serviceLocation.organizationKey
        appinstanceImgr = instance.serviceLocation.appInstanceKey
        appinstanceSmgr = instance.connectedServices[0]?.serviceLocation.appInstanceKey ?? ''
        // Persist non-secret IDs to DB for traceability
        updateRequestStatus(req.id, 'en_proceso', {
          cegid_company_id: companyId,
          cegid_credential_id: credentialId,
        })
      },
    },
    {
      step: 3,
      name: 'verify_instance',
      run: async () => {
        await getInstance(adminToken, companyId)
      },
    },
    {
      step: 4,
      name: 'create_instance_secret',
      run: async () => {
        await createInstanceSecret(adminToken, companyId, credentialId)
      },
    },
    {
      step: 5,
      name: 'verify_secrets',
      run: async () => {
        await getInstanceSecrets(adminToken, companyId, credentialId)
      },
    },
    {
      step: 6,
      name: 'get_client_token',
      run: async () => {
        clientToken = await getClientToken(credentialId, credentialSecret)
        // Clear secret from memory as soon as token is obtained
        credentialSecret = ''
      },
    },
    {
      step: 7,
      name: 'create_company',
      run: async () => {
        await createCompany(clientToken, workspace, organization, appinstanceImgr, req)
      },
    },
    {
      step: 8,
      name: 'configure_signature_provider',
      run: async () => {
        await configureSignatureProvider(clientToken, workspace, organization, appinstanceSmgr)
      },
    },
    {
      step: 9,
      name: 'send_consent',
      run: async () => {
        await sendConsent(clientToken, workspace, organization, appinstanceSmgr, req)
      },
    },
    {
      step: 10,
      name: 'verify_consents',
      run: async () => {
        await getConsents(clientToken, workspace, organization, appinstanceSmgr)
      },
    },
  ]

  for (const { step, name, run } of steps) {
    createProcessLog(req.id, step, name, 'pending')
    try {
      await run()
      // Log only internal ID and step name — no personal data
      createProcessLog(req.id, step, name, 'success', `step_ok:${step}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      createProcessLog(req.id, step, name, 'error', message)
      updateRequestStatus(req.id, 'error', {
        error_step: step,
        error_message: message,
      })
      throw err
    }
  }

  updateRequestStatus(req.id, 'completada')
}
