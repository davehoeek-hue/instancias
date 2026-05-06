// Uses only Web Crypto API — works in Edge middleware and Node.js

export interface SessionPayload {
  partnerId: number
  username: string
  exp: number
}

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000 // 8 hours
export const SESSION_COOKIE = 'partner_session'

function strToBytes(str: string): Uint8Array {
  return new TextEncoder().encode(str)
}

function bytesToBase64url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let binary = ''
  bytes.forEach((b) => (binary += String.fromCharCode(b)))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function base64urlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/')
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4))
  const binary = atob(padded + pad)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function getKey(usage: KeyUsage[]): Promise<CryptoKey> {
  const secret = process.env.SESSION_SECRET ?? 'dev-insecure-secret'
  return crypto.subtle.importKey('raw', strToBytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, usage)
}

export async function createSessionToken(payload: Omit<SessionPayload, 'exp'>): Promise<string> {
  const full: SessionPayload = { ...payload, exp: Date.now() + SESSION_DURATION_MS }
  const json = JSON.stringify(full)
  const data = bytesToBase64url(strToBytes(json).buffer as ArrayBuffer)
  const key = await getKey(['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, strToBytes(data))
  return `${data}.${bytesToBase64url(sig)}`
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const dotIdx = token.lastIndexOf('.')
    if (dotIdx === -1) return null
    const data = token.slice(0, dotIdx)
    const sig = token.slice(dotIdx + 1)
    const key = await getKey(['verify'])
    const valid = await crypto.subtle.verify('HMAC', key, base64urlToBytes(sig), strToBytes(data))
    if (!valid) return null
    const payload = JSON.parse(new TextDecoder().decode(base64urlToBytes(data))) as SessionPayload
    if (payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}
