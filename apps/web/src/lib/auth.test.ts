import { beforeEach, describe, expect, it, vi } from 'vitest'

const kc = vi.hoisted(() => ({
  authenticated: true as boolean,
  token: 'token-1' as string | undefined,
  config: undefined as unknown,
  init: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  updateToken: vi.fn(),
}))

vi.mock('keycloak-js', () => ({
  default: function (config: unknown) {
    kc.config = config
    return kc
  },
}))

const fetchMock = vi.fn()

async function loadAuth() {
  vi.resetModules()
  return import('./auth')
}

/** Sayfa terk edilirken dönen söz tamamlanmaz; belirtilen çağrı yapılana kadar beklenir. */
const settled = (promise: Promise<unknown>) => promise.then(() => 'resolved', () => 'rejected')

beforeEach(() => {
  vi.resetAllMocks()
  kc.authenticated = true
  kc.token = 'token-1'
  kc.init.mockResolvedValue(true)
  kc.updateToken.mockResolvedValue(false)
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('window', { location: { origin: 'https://example.com' } })
})

describe('authorizedGet', () => {
  it('token’ı tazeler ve yalnızca Authorization başlığında gönderir', async () => {
    const { authorizedGet } = await loadAuth()
    await expect(authorizedGet('/me', 'tr')).resolves.toEqual({ ok: true })
    expect(kc.updateToken).toHaveBeenCalledWith(30)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/me')
    expect(init.headers.Authorization).toBe('Bearer token-1')
    expect(kc.login).not.toHaveBeenCalled()
  })

  it('PKCE ile, sessiz SSO sayfasıyla ve eşzamanlı çağrılarda bir kez başlatır', async () => {
    const { authorizedGet } = await loadAuth()
    await Promise.all([authorizedGet('/me', 'tr'), authorizedGet('/me', 'tr')])
    expect(kc.config).toMatchObject({ realm: 'portfolio', clientId: 'portfolio-web' })
    expect(kc.init).toHaveBeenCalledTimes(1)
    expect(kc.init.mock.calls[0][0]).toMatchObject({
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      silentCheckSsoRedirectUri: 'https://example.com/silent-check-sso.html',
    })
  })

  it('oturum yoksa sayfanın diliyle girişe yönlendirir, API’ye istek atmaz', async () => {
    kc.authenticated = false
    const { authorizedGet } = await loadAuth()
    void settled(authorizedGet('/me', 'en'))
    await vi.waitFor(() => expect(kc.login).toHaveBeenCalledWith({ locale: 'en' }))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('oturum bitmişse (token silinmiş) yeniden giriş ister', async () => {
    kc.updateToken.mockImplementation(async () => {
      kc.token = undefined
      throw new Error('invalid_grant')
    })
    const { authorizedGet } = await loadAuth()
    void settled(authorizedGet('/me', 'tr'))
    await vi.waitFor(() => expect(kc.login).toHaveBeenCalledTimes(1))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('geçici yenileme hatasında girişe atmaz, hatayı verir', async () => {
    kc.updateToken.mockRejectedValue(new Error('network'))
    const { authorizedGet } = await loadAuth()
    await expect(authorizedGet('/me', 'tr')).rejects.toThrow('network')
    expect(kc.login).not.toHaveBeenCalled()
  })

  it('API 401 dönerse yönlendirme döngüsüne girmez', async () => {
    fetchMock.mockImplementation(async () => new Response('', { status: 401 }))
    const { authorizedGet } = await loadAuth()
    await expect(authorizedGet('/me', 'tr')).rejects.toMatchObject({ status: 401 })
    expect(kc.login).not.toHaveBeenCalled()
  })

  it('başarısız başlatma saklanmaz, tekrar denenebilir', async () => {
    kc.init.mockRejectedValueOnce(new Error('keycloak kapalı'))
    const { authorizedGet } = await loadAuth()
    await expect(authorizedGet('/me', 'tr')).rejects.toThrow('keycloak kapalı')
    await expect(authorizedGet('/me', 'tr')).resolves.toEqual({ ok: true })
  })
})

describe('logout', () => {
  it('önbelleği siler ve dilin ana sayfasına döner', async () => {
    const { logout } = await loadAuth()
    const { queryClient } = await import('./queryClient')
    queryClient.setQueryData(['me'], { subject: 'x' })
    await logout('tr')
    expect(queryClient.getQueryData(['me'])).toBeUndefined()
    expect(kc.logout).toHaveBeenCalledWith({ redirectUri: 'https://example.com/tr/' })
  })
})
