import type Keycloak from 'keycloak-js'
import { apiGet } from './api'
import type { Locale } from './i18n'
import { queryClient } from './queryClient'
import { pathFor } from './routes'

// Keycloak oturumu (docs/KEYCLOAK.md §4). Yalnızca özel/admin sayfalarının lazy chunk'ından import edilir; public
// sayfalar bu modülü ve keycloak-js'i hiç yüklemez. Buradaki kontroller arayüz kolaylığıdır — yetkiyi backend verir.
// Token yalnızca bellekte (keycloak-js nesnesinde) durur; sayfa yenilenince oturum gizli iframe ile geri alınır.

const TOKEN_MIN_VALIDITY_SECONDS = 30

/** Prod'da aynı origin (nginx /auth/ proxy'si), dev'de compose'daki Keycloak. Realm'deki issuer ile aynı olmalı. */
function keycloakUrl(): string {
  return import.meta.env.DEV ? 'http://localhost:8081/auth' : `${window.location.origin}/auth`
}

let session: Promise<Keycloak> | null = null

async function createSession(): Promise<Keycloak> {
  const { default: KeycloakClient } = await import('keycloak-js')
  const keycloak = new KeycloakClient({ url: keycloakUrl(), realm: 'portfolio', clientId: 'portfolio-web' })
  await keycloak.init({
    onLoad: 'check-sso',
    pkceMethod: 'S256',
    silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
    // Oturum iframe'iyle 5 sn'de bir yoklama yok: başka yerden çıkış, token yenilenirken (≤5 dk) fark edilir.
    checkLoginIframe: false,
  })
  return keycloak
}

function getSession(): Promise<Keycloak> {
  session ??= createSession().catch((error: unknown) => {
    // Başarısız başlatma saklanmaz: "tekrar dene" yeni bir istemciyle başlar.
    session = null
    throw error
  })
  return session
}

/** Giriş sayfasına gider. Sayfa terk edildiği için dönen söz hiç tamamlanmaz (çağıran, ara durum göstermesin). */
async function redirectToLogin(keycloak: Keycloak, locale: Locale): Promise<never> {
  await keycloak.login({ locale })
  return new Promise<never>(() => {})
}

async function accessToken(locale: Locale): Promise<string> {
  const keycloak = await getSession()
  if (!keycloak.authenticated) return redirectToLogin(keycloak, locale)
  try {
    await keycloak.updateToken(TOKEN_MIN_VALIDITY_SECONDS)
  } catch (error) {
    // Oturum bitmişse keycloak-js token'ı siler → yeniden giriş. Token duruyorsa hata geçicidir (ağ, 5xx).
    if (!keycloak.token) return redirectToLogin(keycloak, locale)
    throw error
  }
  return keycloak.token!
}

/**
 * Giriş isteyen uçlara GET. Oturum yoksa giriş sayfasına yönlendirir. 401 burada yeniden girişe YÖNLENDİRMEZ: token
 * az önce yenilendi, 401 yapılandırma hatasıdır (issuer/audience) ve açık oturumla sonsuz yönlendirmeye döner.
 */
export async function authorizedGet<T>(path: string, locale: Locale): Promise<T> {
  const token = await accessToken(locale)
  return apiGet<T>(path, { headers: { Authorization: `Bearer ${token}` } })
}

/** Keycloak oturumunu kapatır ve ana sayfaya döner; özel verinin önbelleği hemen silinir. */
export async function logout(locale: Locale): Promise<void> {
  queryClient.clear()
  const keycloak = await getSession()
  await keycloak.logout({ redirectUri: window.location.origin + pathFor('home', locale) })
}
