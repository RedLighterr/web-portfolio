import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { MeResponse } from '../lib/apiTypes'
import { authorizedGet, logout } from '../lib/auth'
import { useLocale, useT } from '../lib/i18n'
import type { RouteMatch } from '../lib/routes'

// GEÇİCİ: özel alan rotaları için teknik yer tutucu — giriş akışını ve token'ın backend'de doğrulandığını gösterir.
// Özel içerik yok. Gerçek sayfalar Faz 2'de (tasarım onayından sonra) bunun yerini alır. Lazy yüklenir (App.tsx).
export default function PrivateSkeletonPage({ match }: { match: RouteMatch }) {
  const t = useT()
  const lang = useLocale()
  const title = t(`page.${match.page}`, match.params)
  const me = useQuery({
    queryKey: ['me'],
    queryFn: () => authorizedGet<MeResponse>('/me', lang),
    // Otomatik deneme yok: başarısız girişten sonra kendiliğinden yeniden yönlendirme döngüsü olmasın.
    retry: false,
  })

  useEffect(() => {
    document.title = `${title} · ${t('site.name')}`
  }, [title, t])

  return (
    <>
      <h1>{title}</h1>
      {me.isFetching && <p role="status">{t('private.checking')}</p>}
      {!me.isFetching && me.isError && (
        <>
          <p role="alert">{t('private.error')}</p>
          <button type="button" onClick={() => void me.refetch()}>
            {t('private.retry')}
          </button>
        </>
      )}
      {!me.isFetching && me.data && (
        <>
          <p>{t('private.signedInAs', { username: me.data.username ?? me.data.subject })}</p>
          <p>{t('private.roles', { roles: me.data.roles.join(', ') || '—' })}</p>
          <button type="button" onClick={() => void logout(lang)}>
            {t('private.signOut')}
          </button>
        </>
      )}
    </>
  )
}
