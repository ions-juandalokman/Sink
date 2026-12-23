/**
 * Marks (or unmarks) the current browser as a team browser on this host, so its
 * short-link clicks are left out of analytics and click webhooks.
 * `?code=` comes from the authenticated `GET /api/team/optout-code`; `?remove=1` clears it.
 */
export default eventHandler(async (event) => {
  const query = getQuery(event)
  const host = getRequestHost(event)
  const locale = resolveRedirectLocale(event)
  setHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setHeader(event, 'Cache-Control', 'no-store')
  setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')

  if (query.remove === '1') {
    deleteCookie(event, TEAM_OPTOUT_COOKIE, { path: '/', secure: true, httpOnly: true, sameSite: 'lax' })
    return generateTeamOptoutHtml('removed', host, locale)
  }

  const secret = useRuntimeConfig(event).siteToken
  if (!await verifyTeamOptoutCode(secret, query.code)) {
    setResponseStatus(event, 400)
    return generateTeamOptoutHtml('invalid', host, locale)
  }

  setCookie(event, TEAM_OPTOUT_COOKIE, await createTeamCookieValue(secret), {
    path: '/',
    secure: true,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: TEAM_OPTOUT_COOKIE_MAX_AGE_SECONDS,
  })
  return generateTeamOptoutHtml('done', host, locale)
})
