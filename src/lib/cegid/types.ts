export interface CegidTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

export interface CegidInstanceResponse {
  id: string
  name: string
  credentialInfo: {
    id: string
    name: string
    secret: string
  }
  serviceLocation: {
    workspaceKey: string
    organizationKey: string
    appInstanceKey: string
  }
  connectedServices: Array<{
    serviceLocation: {
      appInstanceKey: string
    }
  }>
}

export interface CegidSecretRequest {
  id: string
}

export interface OrchestratorContext {
  requestId: number
  companyNameSlug: string
  companyId: string
  // Admin token (short-lived, not persisted)
  adminToken: string
  // Client credentials from instance creation
  credentialId: string
  credentialSecret: string
  // Instance location keys
  workspace: string
  organization: string
  appinstanceImgr: string
  appinstanceSmgr: string
  // Client token
  clientToken: string
}
