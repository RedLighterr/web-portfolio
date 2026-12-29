import { useEffect } from 'react'
import { useT } from '../lib/i18n'
import type { RouteMatch } from '../lib/routes'

// GEÇİCİ: public rotalar için yer tutucu. Gerçek sayfalar Faz 2'de (tasarım onayından sonra) bunun yerini alır.
// Özel alan rotaları: PrivateSkeletonPage.
export function SkeletonPage({ match }: { match: RouteMatch }) {
  const t = useT()
  const title = t(`page.${match.page}`, match.params)

  useEffect(() => {
    document.title = `${title} · ${t('site.name')}`
  }, [title, t])

  return (
    <>
      <h1>{title}</h1>
      <p>{t('skeleton.notice')}</p>
    </>
  )
}
