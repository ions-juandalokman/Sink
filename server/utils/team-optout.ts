import type { H3Event } from 'h3'

export const TEAM_OPTOUT_COOKIE = 'sink_team'
export const TEAM_OPTOUT_CODE_TTL_SECONDS = 300
export const TEAM_OPTOUT_COOKIE_MAX_AGE_SECONDS = 400 * 24 * 60 * 60

const encoder = new TextEncoder()

function toBase64Url(bytes: ArrayBuffer): string {
  let binary = ''
  for (const byte of new Uint8Array(bytes))
    binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function sign(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return toBase64Url(await crypto.subtle.sign('HMAC', key, encoder.encode(message)))
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length)
    return false
  let diff = 0
  for (let i = 0; i < a.length; i++)
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function verifySigned(secret: string, purpose: string, value: unknown): Promise<number | null> {
  if (!secret || typeof value !== 'string')
    return null
  const match = /^(\d{1,12})\.([\w-]{43})$/.exec(value)
  if (!match)
    return null
  const timestamp = Number(match[1])
  const expected = await sign(secret, `${purpose}:${timestamp}`)
  return safeEqual(expected, match[2]!) ? timestamp : null
}

const nowSeconds = () => Math.floor(Date.now() / 1000)

/** Short-lived code that lets an authenticated dashboard user mark a browser on another host as a team browser. */
export async function createTeamOptoutCode(secret: string, now = nowSeconds()) {
  const expiresAt = now + TEAM_OPTOUT_CODE_TTL_SECONDS
  return { code: `${expiresAt}.${await sign(secret, `team-optout-code:${expiresAt}`)}`, expiresAt }
}

export async function verifyTeamOptoutCode(secret: string, code: unknown, now = nowSeconds()): Promise<boolean> {
  const expiresAt = await verifySigned(secret, 'team-optout-code', code)
  return expiresAt !== null && expiresAt >= now && expiresAt <= now + TEAM_OPTOUT_CODE_TTL_SECONDS
}

export async function createTeamCookieValue(secret: string, now = nowSeconds()): Promise<string> {
  return `${now}.${await sign(secret, `team-cookie:${now}`)}`
}

/** True when the request carries a valid signed team-browser cookie; such clicks are not counted. */
export async function isTeamBrowser(event: H3Event): Promise<boolean> {
  const issuedAt = await verifySigned(useRuntimeConfig(event).siteToken, 'team-cookie', getCookie(event, TEAM_OPTOUT_COOKIE))
  if (issuedAt === null)
    return false
  const now = nowSeconds()
  return issuedAt <= now + 60 && now - issuedAt <= TEAM_OPTOUT_COOKIE_MAX_AGE_SECONDS
}
