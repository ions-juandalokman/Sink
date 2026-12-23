import { env } from 'cloudflare:workers'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { deleteStoredLinks, fetch, fetchWithAuth, postJson, setLinkStoreD1Mode } from './utils'

const createdSlugs: string[] = []

beforeAll(async () => {
  await setLinkStoreD1Mode()
})

afterAll(async () => {
  await deleteStoredLinks(createdSlugs)
})

async function getCode(): Promise<string> {
  const response = await fetchWithAuth('/api/team/optout-code')
  expect(response.status).toBe(200)
  const data = await response.json() as { code: string, expiresAt: number }
  expect(data.expiresAt).toBeGreaterThan(Date.now() / 1000)
  return data.code
}

function cookieFrom(response: Response): string {
  const header = response.headers.get('Set-Cookie') || ''
  const match = /sink_team=([^;]+)/.exec(header)
  expect(match).not.toBeNull()
  return `sink_team=${match![1]}`
}

describe('team browser opt-out', () => {
  it('requires authentication to create a code', async () => {
    const response = await fetch('/api/team/optout-code')
    expect(response.status).toBe(401)
  })

  it('rejects missing, forged and tampered codes', async () => {
    const code = await getCode()
    const [expiresAt] = code.split('.')
    for (const bad of ['', 'nope', `${expiresAt}.${'A'.repeat(43)}`, `${Number(expiresAt) + 1}.${code.split('.')[1]}`]) {
      const response = await fetch(`/_team-optout?code=${encodeURIComponent(bad)}`)
      expect(response.status).toBe(400)
      expect(response.headers.get('Set-Cookie')).toBeNull()
    }
  })

  it('sets a signed cookie and stops counting clicks from that browser', async () => {
    const slug = `team-optout-${crypto.randomUUID().slice(0, 8)}`
    expect((await postJson('/api/link/create', { url: 'https://example.com/team', slug })).status).toBe(201)
    createdSlugs.push(slug)

    const optout = await fetch(`/_team-optout?code=${encodeURIComponent(await getCode())}`)
    expect(optout.status).toBe(200)
    expect(optout.headers.get('Set-Cookie')).toMatch(/HttpOnly/i)
    expect(await optout.text()).toContain('/_team-optout?remove=1')
    const cookie = cookieFrom(optout)

    const write = vi.spyOn(env.ANALYTICS, 'writeDataPoint')
    try {
      const team = await fetch(`/${slug}`, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0', 'Cookie': cookie } })
      expect(team.status).toBe(301)
      expect(team.headers.get('Location')).toBe('https://example.com/team')
      expect(write).not.toHaveBeenCalled()

      const forged = await fetch(`/${slug}`, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0', 'Cookie': `sink_team=${Math.floor(Date.now() / 1000)}.${'B'.repeat(43)}` } })
      expect(forged.status).toBe(301)
      expect(write).toHaveBeenCalledTimes(1)
    }
    finally {
      write.mockRestore()
    }
  })

  it('clears the cookie on remove', async () => {
    const response = await fetch('/_team-optout?remove=1')
    expect(response.status).toBe(200)
    expect(response.headers.get('Set-Cookie')).toMatch(/sink_team=;|Max-Age=0/i)
  })
})
