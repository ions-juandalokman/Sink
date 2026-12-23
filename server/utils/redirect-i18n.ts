import type { H3Event } from 'h3'
import { parseAcceptLanguage } from 'intl-parse-accept-language'

interface RedirectTranslation {
  passwordTitle: string
  passwordLabel: string
  passwordPlaceholder: string
  passwordError: string
  continue: string
  unsafeTitle: string
  unsafeDesc: string
  goBack: string
  landingRedirecting: string
  landingContinue: string
  landingDestination: string
  optoutDone: string
  optoutHint: string
  optoutRemoved: string
  optoutInvalid: string
  optoutRemove: string
}

const REDIRECT_LOCALES = [
  'de-DE',
  'en-US',
  'fr-FR',
  'id-ID',
  'it-IT',
  'pt-BR',
  'pt-PT',
  'vi-VN',
  'zh-CN',
  'zh-TW',
] as const

export type RedirectLocale = typeof REDIRECT_LOCALES[number]

const DEFAULT_REDIRECT_LOCALE = 'en-US' satisfies RedirectLocale
const REDIRECT_LOCALE_COOKIE = 'sink_i18n_redirected'

export const REDIRECT_TRANSLATIONS = {
  'de-DE': {
    passwordTitle: 'Passwort erforderlich',
    passwordLabel: 'Passwort',
    passwordPlaceholder: 'Passwort eingeben',
    passwordError: 'Falsches Passwort',
    continue: 'Weiter',
    unsafeTitle: 'Potenziell unsicherer Link',
    unsafeDesc: 'Dieser Link wurde als potenziell unsicher markiert. Gehen Sie mit Vorsicht vor.',
    goBack: 'Zurück',
    landingRedirecting: 'Sie werden in {seconds} Sekunden weitergeleitet.',
    landingContinue: 'Jetzt fortfahren',
    landingDestination: 'Ziel',
    optoutDone: 'Dieser Browser wird nicht mehr in der Klickstatistik gezählt',
    optoutHint: 'Kurzlinks auf {host} funktionieren weiterhin, aber Klicks aus diesem Browser werden nicht mehr gezählt. Wiederholen Sie dies in jedem Browser und auf jedem Gerät.',
    optoutRemoved: 'Dieser Browser wird wieder gezählt',
    optoutInvalid: 'Dieser Ausschlusslink ist abgelaufen. Öffnen Sie ihn erneut im Dashboard.',
    optoutRemove: 'Diesen Browser wieder zählen',
  },
  'en-US': {
    passwordTitle: 'Password Required',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter password',
    passwordError: 'Incorrect password',
    continue: 'Continue',
    unsafeTitle: 'Potentially Unsafe Link',
    unsafeDesc: 'This link has been flagged as potentially unsafe. Proceed with caution.',
    goBack: 'Go Back',
    landingRedirecting: 'You will be redirected in {seconds} seconds.',
    landingContinue: 'Continue now',
    landingDestination: 'Destination',
    optoutDone: 'This browser is excluded from click stats',
    optoutHint: 'Short links on {host} still work, but clicks from this browser are no longer counted. Repeat this on each browser and device you use.',
    optoutRemoved: 'This browser is counted again',
    optoutInvalid: 'This opt-out link has expired. Open it again from the dashboard.',
    optoutRemove: 'Count this browser again',
  },
  'fr-FR': {
    passwordTitle: 'Mot de passe requis',
    passwordLabel: 'Mot de passe',
    passwordPlaceholder: 'Entrez le mot de passe',
    passwordError: 'Mot de passe incorrect',
    continue: 'Continuer',
    unsafeTitle: 'Lien potentiellement dangereux',
    unsafeDesc: 'Ce lien a été signalé comme potentiellement dangereux. Procédez avec prudence.',
    goBack: 'Retour',
    landingRedirecting: 'Vous serez redirigé dans {seconds} secondes.',
    landingContinue: 'Continuer maintenant',
    landingDestination: 'Destination',
    optoutDone: 'Ce navigateur est exclu des statistiques de clics',
    optoutHint: 'Les liens courts sur {host} fonctionnent toujours, mais les clics de ce navigateur ne sont plus comptés. Répétez l’opération sur chaque navigateur et appareil.',
    optoutRemoved: 'Ce navigateur est de nouveau compté',
    optoutInvalid: 'Ce lien d’exclusion a expiré. Rouvrez-le depuis le tableau de bord.',
    optoutRemove: 'Compter à nouveau ce navigateur',
  },
  'id-ID': {
    passwordTitle: 'Diperlukan Kata Sandi',
    passwordLabel: 'Kata Sandi',
    passwordPlaceholder: 'Masukkan kata sandi',
    passwordError: 'Kata sandi salah',
    continue: 'Lanjutkan',
    unsafeTitle: 'Tautan Berpotensi Tidak Aman',
    unsafeDesc: 'Tautan ini telah ditandai berpotensi tidak aman. Lanjutkan dengan hati-hati.',
    goBack: 'Kembali',
    landingRedirecting: 'Anda akan diarahkan dalam {seconds} detik.',
    landingContinue: 'Lanjutkan sekarang',
    landingDestination: 'Tujuan',
    optoutDone: 'Browser ini dikecualikan dari statistik klik',
    optoutHint: 'Tautan pendek di {host} tetap berfungsi, tetapi klik dari browser ini tidak lagi dihitung. Ulangi di setiap browser dan perangkat yang Anda gunakan.',
    optoutRemoved: 'Browser ini dihitung kembali',
    optoutInvalid: 'Tautan pengecualian ini sudah kedaluwarsa. Buka lagi dari dasbor.',
    optoutRemove: 'Hitung browser ini lagi',
  },
  'it-IT': {
    passwordTitle: 'Password richiesta',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Inserisci la password',
    passwordError: 'Password errata',
    continue: 'Continua',
    unsafeTitle: 'Link potenzialmente non sicuro',
    unsafeDesc: 'Questo link è stato contrassegnato come potenzialmente non sicuro. Procedi con cautela.',
    goBack: 'Indietro',
    landingRedirecting: 'Verrai reindirizzato tra {seconds} secondi.',
    landingContinue: 'Continua ora',
    landingDestination: 'Destinazione',
    optoutDone: 'Questo browser è escluso dalle statistiche dei clic',
    optoutHint: 'I link brevi su {host} funzionano ancora, ma i clic da questo browser non vengono più conteggiati. Ripeti su ogni browser e dispositivo.',
    optoutRemoved: 'Questo browser viene di nuovo conteggiato',
    optoutInvalid: 'Questo link di esclusione è scaduto. Aprilo di nuovo dalla dashboard.',
    optoutRemove: 'Conteggia di nuovo questo browser',
  },
  'pt-BR': {
    passwordTitle: 'Senha necessária',
    passwordLabel: 'Senha',
    passwordPlaceholder: 'Digite a senha',
    passwordError: 'Senha incorreta',
    continue: 'Continuar',
    unsafeTitle: 'Link potencialmente inseguro',
    unsafeDesc: 'Este link foi sinalizado como potencialmente inseguro. Prossiga com cuidado.',
    goBack: 'Voltar',
    landingRedirecting: 'Você será redirecionado em {seconds} segundos.',
    landingContinue: 'Continuar agora',
    landingDestination: 'Destino',
    optoutDone: 'Este navegador foi excluído das estatísticas de cliques',
    optoutHint: 'Os links curtos em {host} continuam funcionando, mas os cliques deste navegador não são mais contados. Repita em cada navegador e dispositivo.',
    optoutRemoved: 'Este navegador voltou a ser contado',
    optoutInvalid: 'Este link de exclusão expirou. Abra-o novamente pelo painel.',
    optoutRemove: 'Contar este navegador novamente',
  },
  'pt-PT': {
    passwordTitle: 'Palavra-passe necessária',
    passwordLabel: 'Palavra-passe',
    passwordPlaceholder: 'Introduza a palavra-passe',
    passwordError: 'Palavra-passe incorreta',
    continue: 'Continuar',
    unsafeTitle: 'Ligação potencialmente insegura',
    unsafeDesc: 'Esta ligação foi assinalada como potencialmente insegura. Prossiga com cuidado.',
    goBack: 'Voltar',
    landingRedirecting: 'Será redirecionado dentro de {seconds} segundos.',
    landingContinue: 'Continuar agora',
    landingDestination: 'Destino',
    optoutDone: 'Este navegador foi excluído das estatísticas de cliques',
    optoutHint: 'As ligações curtas em {host} continuam a funcionar, mas os cliques deste navegador deixam de ser contados. Repita em cada navegador e dispositivo.',
    optoutRemoved: 'Este navegador volta a ser contado',
    optoutInvalid: 'Esta ligação de exclusão expirou. Abra-a novamente a partir do painel.',
    optoutRemove: 'Contar este navegador novamente',
  },
  'vi-VN': {
    passwordTitle: 'Yêu cầu mật khẩu',
    passwordLabel: 'Mật khẩu',
    passwordPlaceholder: 'Nhập mật khẩu',
    passwordError: 'Mật khẩu không đúng',
    continue: 'Tiếp tục',
    unsafeTitle: 'Liên kết có thể không an toàn',
    unsafeDesc: 'Liên kết này đã bị đánh dấu là có thể không an toàn. Hãy thận trọng khi tiếp tục.',
    goBack: 'Quay lại',
    landingRedirecting: 'Bạn sẽ được chuyển hướng sau {seconds} giây.',
    landingContinue: 'Tiếp tục ngay',
    landingDestination: 'Đích đến',
    optoutDone: 'Trình duyệt này đã được loại khỏi thống kê lượt nhấp',
    optoutHint: 'Liên kết rút gọn trên {host} vẫn hoạt động, nhưng lượt nhấp từ trình duyệt này sẽ không được tính. Lặp lại trên mỗi trình duyệt và thiết bị.',
    optoutRemoved: 'Trình duyệt này được tính lại',
    optoutInvalid: 'Liên kết loại trừ này đã hết hạn. Hãy mở lại từ bảng điều khiển.',
    optoutRemove: 'Tính lại trình duyệt này',
  },
  'zh-CN': {
    passwordTitle: '需要密码',
    passwordLabel: '密码',
    passwordPlaceholder: '请输入密码',
    passwordError: '密码错误',
    continue: '继续',
    unsafeTitle: '潜在不安全链接',
    unsafeDesc: '此链接已被标记为潜在不安全。请谨慎访问。',
    goBack: '返回',
    landingRedirecting: '{seconds} 秒后将自动跳转。',
    landingContinue: '立即前往',
    landingDestination: '目标地址',
    optoutDone: '此浏览器已从点击统计中排除',
    optoutHint: '{host} 上的短链接仍可正常使用，但此浏览器的点击将不再计入。请在每个浏览器和设备上重复此操作。',
    optoutRemoved: '此浏览器已恢复计数',
    optoutInvalid: '此排除链接已过期，请从控制台重新打开。',
    optoutRemove: '恢复统计此浏览器',
  },
  'zh-TW': {
    passwordTitle: '需要密碼',
    passwordLabel: '密碼',
    passwordPlaceholder: '請輸入密碼',
    passwordError: '密碼錯誤',
    continue: '繼續',
    unsafeTitle: '潛在不安全連結',
    unsafeDesc: '此連結已被標記為潛在不安全。請謹慎訪問。',
    goBack: '返回',
    landingRedirecting: '{seconds} 秒後將自動跳轉。',
    landingContinue: '立即前往',
    landingDestination: '目標網址',
    optoutDone: '此瀏覽器已從點擊統計中排除',
    optoutHint: '{host} 上的短網址仍可正常使用，但此瀏覽器的點擊將不再計入。請在每個瀏覽器和裝置上重複此操作。',
    optoutRemoved: '此瀏覽器已恢復計數',
    optoutInvalid: '此排除連結已過期，請從控制台重新開啟。',
    optoutRemove: '恢復統計此瀏覽器',
  },
} as const satisfies Record<RedirectLocale, RedirectTranslation>

const SUPPORTED_LOCALES = [...REDIRECT_LOCALES]

const LOCALE_ALIASES: Record<string, RedirectLocale> = {
  'de': 'de-DE',
  'en': 'en-US',
  'fr': 'fr-FR',
  'id': 'id-ID',
  'it': 'it-IT',
  'pt': 'pt-BR',
  'vi': 'vi-VN',
  'zh': 'zh-CN',
  'zh-Hans': 'zh-CN',
  'zh-Hant': 'zh-TW',
  'zh-HK': 'zh-TW',
  'zh-MO': 'zh-TW',
}

function normalizeLocaleCode(code: string): string {
  const normalized = code.replace('_', '-')
  try {
    return Intl.getCanonicalLocales(normalized)[0] || ''
  }
  catch {
    return ''
  }
}

function resolveLocaleCode(code: string | undefined): RedirectLocale | undefined {
  if (!code)
    return undefined

  const normalized = normalizeLocaleCode(code)
  if (!normalized)
    return undefined

  if (SUPPORTED_LOCALES.includes(normalized as RedirectLocale))
    return normalized as RedirectLocale

  const alias = LOCALE_ALIASES[normalized]
  if (alias)
    return alias

  const prefix = normalized.split('-')[0]
  return prefix ? LOCALE_ALIASES[prefix] : undefined
}

export function resolveRedirectLocale(event: H3Event): RedirectLocale {
  const cookieLocale = resolveLocaleCode(getCookie(event, REDIRECT_LOCALE_COOKIE))
  if (cookieLocale)
    return cookieLocale

  const header = getHeader(event, 'accept-language')
  if (!header)
    return DEFAULT_REDIRECT_LOCALE

  for (const code of parseAcceptLanguage(header)) {
    const locale = resolveLocaleCode(code)
    if (locale)
      return locale
  }

  return DEFAULT_REDIRECT_LOCALE
}
