defineRouteMeta({
  openAPI: {
    description: 'Create a short-lived code that excludes a browser from click analytics on a short-link host (open /_team-optout?code=... there)',
    responses: {
      200: { description: 'The opt-out code and its expiry (Unix seconds)' },
    },
  },
})

export default eventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  return createTeamOptoutCode(useRuntimeConfig(event).siteToken)
})
