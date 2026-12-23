import type { Link } from '#shared/schemas/link'
import { escape } from 'es-toolkit/string'
import { parseURL } from 'ufo'

const CLOAKING_IFRAME_SANDBOX = [
  'allow-scripts',
  'allow-same-origin',
  'allow-forms',
  'allow-popups',
  'allow-popups-to-escape-sandbox',
  'allow-top-navigation-by-user-activation',
  'allow-downloads',
  'allow-modals',
].join(' ')

function resolveAssetUrl(asset: string | undefined, baseUrl: string) {
  return asset?.startsWith('/') ? `${baseUrl}${asset}` : asset
}

function buildFaviconTag(favicon?: string) {
  return favicon ? `\n    <link rel="icon" href="${escape(favicon)}">` : ''
}

function buildMetaTags(link: Link, baseUrl: string, options: { disableOg?: boolean } = {}) {
  const { host: hostname } = parseURL(link.url)
  const title = link.title || hostname || 'Link'
  const faviconUrl = resolveAssetUrl(link.favicon, baseUrl)

  if (options.disableOg) {
    const tags = [
      '<meta name="robots" content="noindex, nofollow">',
      link.description ? `<meta name="description" content="${escape(link.description)}">` : '',
    ].filter(Boolean).join('\n    ') + buildFaviconTag(faviconUrl)
    return { title, tags }
  }

  const imageUrl = resolveAssetUrl(link.image, baseUrl)
  const twitterCard = imageUrl ? 'summary_large_image' : 'summary'

  const tags = [
    link.description ? `<meta name="description" content="${escape(link.description)}">` : '',
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${escape(baseUrl)}/${escape(link.slug)}">`,
    `<meta property="og:title" content="${escape(title)}">`,
    link.description ? `<meta property="og:description" content="${escape(link.description)}">` : '',
    imageUrl ? `<meta property="og:image" content="${escape(imageUrl)}">` : '',
    `<meta name="twitter:card" content="${twitterCard}">`,
    `<meta name="twitter:title" content="${escape(title)}">`,
    link.description ? `<meta name="twitter:description" content="${escape(link.description)}">` : '',
    imageUrl ? `<meta name="twitter:image" content="${escape(imageUrl)}">` : '',
  ].filter(Boolean).join('\n    ') + buildFaviconTag(faviconUrl)

  return { title, tags }
}

export function generateCloakingHtml(link: Link, targetUrl: string, baseUrl: string, options: { disableOg?: boolean } = {}): string {
  const { title, tags } = buildMetaTags(link, baseUrl, options)

  return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escape(title)}</title>
    ${tags}
</head>
<body style="margin:0;overflow:hidden">
    <iframe src="${escape(targetUrl)}" style="width:100%;height:100%;width:100vw;height:100vh;border:none" sandbox="${CLOAKING_IFRAME_SANDBOX}" allowfullscreen referrerpolicy="no-referrer"></iframe>
    <noscript><meta http-equiv="refresh" content="0;url=${escape(targetUrl)}"></noscript>
</body>
</html>`
}

interface PasswordHtmlOptions {
  hasError?: boolean
  locale?: RedirectLocale
  favicon?: string
}

export function generatePasswordHtml(slug: string, options: PasswordHtmlOptions = {}): string {
  const { hasError = false, locale = 'en-US', favicon } = options
  const t = REDIRECT_TRANSLATIONS[locale]
  return `<!DOCTYPE html>
<html lang="${escape(locale)}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="dark">
    <meta name="robots" content="noindex">
    <title>${escape(t.passwordTitle)}</title>${buildFaviconTag(favicon)}
    <style>
      :root{color-scheme:dark}
      *{margin:0;padding:0;box-sizing:border-box}
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#09090b;color:#fafafa}
      .card{background:#0a0a0a;border:1px solid #27272a;border-radius:8px;padding:2rem;width:100%;max-width:360px;margin:1rem;box-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -1px rgba(0,0,0,.06)}
      h1{font-size:1.125rem;font-weight:600;margin-bottom:1.5rem;text-align:center;letter-spacing:-.025em}
      .error{color:#ef4444;font-size:.875rem;margin-bottom:1rem;text-align:center;font-weight:500}
      label{display:block;font-size:.875rem;font-weight:500;margin-bottom:.5rem;color:#fafafa}
      input[type=password]{width:100%;padding:.5rem .75rem;background:#09090b;border:1px solid #27272a;border-radius:6px;font-size:.875rem;color:#fafafa;margin-bottom:1rem;transition:border-color .15s ease}
      input[type=password]:focus-visible{border-color:#a1a1aa;outline:2px solid #a1a1aa;outline-offset:2px}
      input[type=password]::placeholder{color:#71717a}
      button{width:100%;padding:.5rem;background:#fafafa;color:#18181b;border:none;border-radius:6px;font-size:.875rem;font-weight:500;cursor:pointer;transition:background-color .15s ease}
      button:hover{background:#e4e4e7}
      button:focus-visible{outline:2px solid #a1a1aa;outline-offset:2px}
    </style>
</head>
<body>
    <main class="card">
        <h1>${escape(t.passwordTitle)}</h1>${hasError ? `\n        <p id="password-error" class="error" role="alert">${escape(t.passwordError)}</p>` : ''}
        <form method="POST" action="/${escape(slug)}">
            <label for="password">${escape(t.passwordLabel)}</label>
            <input type="password" id="password" name="password" autocomplete="current-password" required autofocus placeholder="${escape(t.passwordPlaceholder)}"${hasError ? ' aria-invalid="true" aria-describedby="password-error"' : ''}>
            <button type="submit">${escape(t.continue)}</button>
        </form>
    </main>
</body>
</html>`
}

interface UnsafeWarningHtmlOptions {
  password?: string
  locale?: RedirectLocale
  favicon?: string
}

export function generateUnsafeWarningHtml(slug: string, targetUrl: string, options: UnsafeWarningHtmlOptions = {}): string {
  const { password, locale = 'en-US', favicon } = options
  const t = REDIRECT_TRANSLATIONS[locale]
  return `<!DOCTYPE html>
<html lang="${escape(locale)}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="dark">
    <meta name="robots" content="noindex">
    <title>${escape(t.unsafeTitle)}</title>${buildFaviconTag(favicon)}
    <style>
      :root{color-scheme:dark}
      *{margin:0;padding:0;box-sizing:border-box}
      body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#09090b;color:#fafafa}
      .card{background:#0a0a0a;border:1px solid #27272a;border-radius:8px;padding:2rem;width:100%;max-width:420px;margin:1rem;box-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -1px rgba(0,0,0,.06)}
      .warning{display:flex;align-items:center;justify-content:center;gap:.75rem;margin-bottom:1rem}
      .warning svg{width:1.5rem;height:1.5rem;color:#ef4444;flex-shrink:0}
      h1{font-size:1.125rem;font-weight:600;letter-spacing:-.025em;color:#ef4444}
      .desc{font-size:.875rem;color:#a1a1aa;margin-bottom:1rem;line-height:1.5;text-align:center}
      .url{font-size:.8125rem;color:#a1a1aa;background:#18181b;border:1px solid #27272a;border-radius:6px;padding:.5rem .75rem;word-break:break-all;margin-bottom:1.5rem;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace}
      .actions{display:flex;gap:.75rem}
      .btn{flex:1;padding:.5rem;border-radius:6px;font-size:.875rem;font-weight:500;cursor:pointer;text-align:center;text-decoration:none;border:none;transition:background-color .15s ease}
      .btn:focus-visible{outline:2px solid #a1a1aa;outline-offset:2px}
      .btn-back{border:1px solid #27272a;background:#18181b;color:#fafafa}
      .btn-back:hover{background:#27272a}
      .btn-continue{background:#fafafa;color:#18181b}
      .btn-continue:hover{background:#e4e4e7}
    </style>
</head>
<body>
    <main class="card">
        <div class="warning">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
            <h1>${escape(t.unsafeTitle)}</h1>
        </div>
        <p class="desc">${escape(t.unsafeDesc)}</p>
        <div class="url">${escape(targetUrl)}</div>
        <div class="actions">
            <a href="javascript:history.back()" class="btn btn-back">${escape(t.goBack)}</a>
            <form method="POST" action="/${escape(slug)}" style="flex:1;display:flex">
                <input type="hidden" name="confirm" value="true">${password ? `\n                <input type="hidden" name="password" value="${escape(password)}">` : ''}
                <button type="submit" class="btn btn-continue" style="width:100%">${escape(t.continue)}</button>
            </form>
        </div>
    </main>
</body>
</html>`
}

export function generateNoOgHtml(): string {
  return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="robots" content="noindex, nofollow">
</head>
<body></body>
</html>`
}

export function generateOgHtml(link: Link, targetUrl: string, baseUrl: string): string {
  const { title, tags } = buildMetaTags(link, baseUrl)

  return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>${escape(title)}</title>
    ${tags}
    <meta http-equiv="refresh" content="1;url=${escape(targetUrl)}">
</head>
<body>
    <p>Redirecting to <a href="${escape(targetUrl)}">${escape(targetUrl)}</a>...</p>
</body>
</html>`
}

export interface LandingHtmlOptions {
  seconds: number
  locale?: RedirectLocale
  brandName?: string
  brandLogo?: string
  brandColor?: string
}

const HEX_COLOR_REGEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

function isSafeAssetUrl(url: string | undefined): url is string {
  if (!url)
    return false
  if (url.startsWith('/') && !url.startsWith('//'))
    return true
  try {
    const { protocol } = new URL(url)
    return protocol === 'http:' || protocol === 'https:'
  }
  catch {
    return false
  }
}

/**
 * Timed landing page shown to browsers before redirecting to the target.
 * Uses the link's title, description and image, then redirects after `seconds`
 * via script, with a meta refresh as the no-script fallback.
 */
export function generateLandingHtml(link: Link, targetUrl: string, baseUrl: string, options: LandingHtmlOptions): string {
  const { seconds, locale = 'en-US', brandName, brandLogo, brandColor } = options
  const t = REDIRECT_TRANSLATIONS[locale]
  const { title, tags } = buildMetaTags(link, baseUrl)
  const imageUrl = resolveAssetUrl(link.image, baseUrl)
  const logoUrl = resolveAssetUrl(brandLogo, baseUrl)
  const accent = brandColor && HEX_COLOR_REGEX.test(brandColor) ? brandColor : '#262626'
  const host = parseURL(baseUrl).host || ''
  const countdown = escape(t.landingRedirecting).replace('{seconds}', `<span id="landing-seconds">${seconds}</span>`)
  const brand = brandName || logoUrl
    ? `
        <header class="brand">${isSafeAssetUrl(logoUrl) ? `<img src="${escape(logoUrl)}" alt="" width="36" height="36">` : ''}
            <div><strong>${escape(brandName || host)}</strong><small>${escape(host)}</small></div>
        </header>`
    : ''

  return `<!DOCTYPE html>
<html lang="${escape(locale)}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <meta name="robots" content="noindex">
    <title>${escape(title)}</title>
    ${tags}
    <noscript><meta http-equiv="refresh" content="${seconds};url=${escape(targetUrl)}"></noscript>
    <style>
      :root{color-scheme:light dark;--bg:#f4f4f5;--card:#fff;--fg:#1c1c1c;--muted:#6b6b6b;--line:rgba(0,0,0,.08);--soft:#f4f4f5;--accent:${accent}}
      @media(prefers-color-scheme:dark){:root{--bg:#0f0f0f;--card:#161616;--fg:#f5f5f5;--muted:#9a9a9a;--line:rgba(255,255,255,.08);--soft:rgba(255,255,255,.05)}}
      *{margin:0;padding:0;box-sizing:border-box;min-width:0}
      body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:1.5rem 1rem;background:var(--bg);color:var(--fg);-webkit-font-smoothing:antialiased}
      .card{background:var(--card);border:1px solid var(--line);border-radius:14px;width:100%;max-width:440px;overflow:hidden}
      .brand{display:flex;align-items:center;gap:.625rem;padding:1rem 1.25rem;border-bottom:1px solid var(--line)}
      .brand img{width:36px;height:36px;border-radius:9px;object-fit:contain}
      .brand strong{display:block;font-size:.9375rem;line-height:1.2}
      .brand small{display:block;font-size:.8125rem;color:var(--muted)}
      .hero{display:block;width:100%;aspect-ratio:1.91/1;object-fit:cover;background:var(--soft)}
      .body{padding:1.25rem}
      h1{font-size:1.25rem;line-height:1.3;letter-spacing:-.01em;margin-bottom:.375rem;overflow-wrap:anywhere}
      .desc{color:var(--muted);font-size:.9375rem;line-height:1.5;margin-bottom:1rem}
      .dest{font-size:.8125rem;color:var(--muted);background:var(--soft);border-radius:8px;padding:.5rem .75rem;overflow-wrap:anywhere;margin-bottom:1.25rem}
      .countdown{display:flex;align-items:center;gap:1rem}
      .ring{position:relative;width:56px;height:56px;flex:none}
      .ring svg{display:block;transform:rotate(-90deg)}
      .ring circle{fill:none;stroke-width:5}
      .ring .track{stroke:var(--line)}
      .ring .arc{stroke:var(--accent);stroke-linecap:round;stroke-dasharray:150.8;stroke-dashoffset:0;animation:drain ${seconds}s linear forwards}
      .ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:1.125rem;font-weight:600}
      @keyframes drain{to{stroke-dashoffset:150.8}}
      @media(prefers-reduced-motion:reduce){.ring .arc{animation:none}}
      .status{font-size:.875rem;color:var(--muted)}
      .status span{font-weight:600;color:var(--fg)}
      .btn{display:flex;align-items:center;justify-content:center;width:100%;height:44px;margin-top:1rem;border-radius:9px;background:var(--accent);color:#fff;font-size:.9375rem;font-weight:600;text-decoration:none}
      .btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
    </style>
</head>
<body>
    <main class="card">${brand}${isSafeAssetUrl(imageUrl) ? `\n        <img class="hero" src="${escape(imageUrl)}" alt="">` : ''}
        <div class="body">
            <h1>${escape(title)}</h1>${link.description ? `\n            <p class="desc">${escape(link.description)}</p>` : ''}
            <p class="dest">${escape(t.landingDestination)}: ${escape(targetUrl)}</p>
            <div class="countdown">
                <div class="ring" aria-hidden="true">
                    <svg width="56" height="56" viewBox="0 0 56 56"><circle class="track" cx="28" cy="28" r="24"/><circle class="arc" cx="28" cy="28" r="24"/></svg>
                    <b id="landing-ring-seconds">${seconds}</b>
                </div>
                <p class="status" aria-live="polite">${countdown}</p>
            </div>
            <a id="landing-go" class="btn" href="${escape(targetUrl)}">${escape(t.landingContinue)}</a>
        </div>
    </main>
    <script>
      (function () {
        var left = ${seconds}
        var label = document.getElementById('landing-seconds')
        var ring = document.getElementById('landing-ring-seconds')
        var target = document.getElementById('landing-go').href
        var timer = setInterval(function () {
          left -= 1
          if (label) label.textContent = String(Math.max(left, 0))
          if (ring) ring.textContent = String(Math.max(left, 0))
          if (left <= 0) {
            clearInterval(timer)
            location.replace(target)
          }
        }, 1000)
      })()
    </script>
</body>
</html>`
}

export type TeamOptoutState = 'done' | 'removed' | 'invalid'

/** Confirmation page for /_team-optout. */
export function generateTeamOptoutHtml(state: TeamOptoutState, host: string, locale: RedirectLocale = 'en-US'): string {
  const t = REDIRECT_TRANSLATIONS[locale]
  const title = state === 'done' ? t.optoutDone : state === 'removed' ? t.optoutRemoved : t.optoutInvalid
  const hint = state === 'done' ? `\n        <p>${escape(t.optoutHint).replace('{host}', `<strong>${escape(host)}</strong>`)}</p>` : ''
  const action = state === 'done' ? `\n        <a class="btn" href="/_team-optout?remove=1">${escape(t.optoutRemove)}</a>` : ''
  return `<!DOCTYPE html>
<html lang="${escape(locale)}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <meta name="robots" content="noindex, nofollow">
    <title>${escape(title)}</title>
    <style>
      :root{color-scheme:light dark;--bg:#f4f4f5;--card:#fff;--fg:#1c1c1c;--muted:#6b6b6b;--line:rgba(0,0,0,.08)}
      @media(prefers-color-scheme:dark){:root{--bg:#0f0f0f;--card:#161616;--fg:#f5f5f5;--muted:#9a9a9a;--line:rgba(255,255,255,.08)}}
      *{margin:0;padding:0;box-sizing:border-box}
      body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:1rem;background:var(--bg);color:var(--fg)}
      main{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:1.5rem;max-width:420px;width:100%}
      h1{font-size:1.125rem;line-height:1.35;margin-bottom:.5rem}
      p{font-size:.9375rem;line-height:1.5;color:var(--muted)}
      p strong{color:var(--fg)}
      .btn{display:inline-flex;margin-top:1rem;font-size:.875rem;color:var(--fg);text-decoration:underline}
    </style>
</head>
<body>
    <main>
        <h1>${escape(title)}</h1>${hint}${action}
    </main>
</body>
</html>`
}
