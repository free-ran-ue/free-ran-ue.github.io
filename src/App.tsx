import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from '@/lib/theme'
import { I18nProvider, type Lang } from '@/i18n'
import { UiContext } from '@/lib/ui'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { SearchDialog } from '@/components/SearchDialog'
import { Home } from '@/routes/Home'
import { DocPage } from '@/routes/DocPage'
import { NotFound } from '@/routes/NotFound'
import { findPage } from '@/content/nav'

function DocRoute() {
  const { pathname, hash } = useLocation()
  const route = pathname.endsWith('/') ? pathname : `${pathname}/`
  const page = findPage(route)
  if (page && route !== pathname) return <Navigate to={route + hash} replace />
  return page ? <DocPage page={page} /> : <NotFound />
}

export function App({ initialLang = 'en' }: { initialLang?: Lang }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setNavOpen(false), [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      } else if (e.key === '/' && !/input|textarea/i.test((e.target as HTMLElement).tagName)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const ui = useMemo(() => ({ searchOpen, setSearchOpen, navOpen, setNavOpen }), [searchOpen, navOpen])

  return (
    <I18nProvider initial={initialLang}>
      <ThemeProvider>
        <UiContext.Provider value={ui}>
          <div className="app">
            <Header />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="*" element={<DocRoute />} />
            </Routes>
            <Footer />
            {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
          </div>
        </UiContext.Provider>
      </ThemeProvider>
    </I18nProvider>
  )
}
