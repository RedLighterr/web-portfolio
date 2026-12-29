import { Suspense, lazy, useEffect } from 'react'
import { SkeletonShell } from './components/SkeletonShell'
import { DEFAULT_LOCALE, LocaleContext, preferredLocale } from './lib/i18n'
import { navigateTo, useLocation } from './lib/location'
import { isPrivatePage, localeFromPath, matchRoute, pathFor, type RouteMatch } from './lib/routes'
import { NotFoundPage } from './pages/NotFoundPage'
import { SkeletonPage } from './pages/SkeletonPage'

// Özel alan ayrı chunk'ta: public sayfalar bu kodu ve keycloak-js'i indirmez (CLAUDE.md Erişim Kuralı).
const PrivateSkeletonPage = lazy(() => import('./pages/PrivateSkeletonPage'))

function renderPage(match: RouteMatch | null) {
  if (!match) return <NotFoundPage />
  if (!isPrivatePage(match.page)) return <SkeletonPage match={match} />
  return (
    <Suspense fallback={null}>
      <PrivateSkeletonPage match={match} />
    </Suspense>
  )
}

function App() {
  const { pathname } = useLocation()
  const match = matchRoute(pathname)
  const isRoot = pathname === '/'
  const lang = match?.lang ?? localeFromPath(pathname) ?? DEFAULT_LOCALE

  // `/` → tercih edilen dil. Prod'da bunu nginx yapar (istek sunucuya gelmeden); dev sunucusunda burada.
  useEffect(() => {
    if (isRoot) navigateTo(pathFor('home', preferredLocale(document.cookie, navigator.languages)), true)
  }, [isRoot])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  if (isRoot) return null

  return (
    <LocaleContext value={lang}>
      <SkeletonShell match={match}>{renderPage(match)}</SkeletonShell>
    </LocaleContext>
  )
}

export default App
