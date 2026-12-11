import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { alternateLanguage, fileToRoute, type FlatPage } from '@/content/nav'
import { usePages } from '@/content/pages'
import { useUi, SITE_REPO } from '@/lib/ui'
import { Sidebar } from '@/components/Sidebar'
import { Toc, type TocItem } from '@/components/Toc'
import { Pager } from '@/components/Pager'
import { Icon } from '@/components/Icon'
import { navLabel, sectionTitle, useI18n } from '@/i18n'

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady])
  return null
}

function Skeleton() {
  return (
    <div className="skeleton" aria-busy="true">
      <i style={{ width: '55%', height: 38 }} />
      <i />
      <i />
      <i style={{ width: '80%' }} />
      <i style={{ height: 120 }} />
    </div>
  )
}

function ReadingProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return <div className="reading-progress" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />
}

export function DocPage({ page }: { page: FlatPage }) {
  const pages = usePages()
  const { hash } = useLocation()
  const { navOpen, setNavOpen } = useUi()
  const { t, lang: uiLang } = useI18n()
  // Chinese UI shows the translation from src/pages-zh/ when there is one
  const zh = uiLang === 'zh' && pages.hasZh(page.file)
  const Page = pages.get(page.file, uiLang)
  const shownRoute = useRef<string>(undefined)
  const article = useRef<HTMLElement>(null)
  const [toc, setToc] = useState<TocItem[]>([])
  const alt = alternateLanguage(page.route)
  const isBook = page.section.id === '5g-core-book'
  const lang = isBook ? (page.route.includes('/zh/') ? 'zh' : 'en') : undefined

  const onReady = useCallback(() => {
    const root = article.current
    if (!root) return
    const items = [...root.querySelectorAll<HTMLElement>('h2.doc-heading[id], h3.doc-heading[id]')].map(
      (h) => ({
        id: h.id,
        depth: h.tagName === 'H2' ? 2 : 3,
        text: (h.textContent ?? '').replace(/#$/, '').trim(),
      }),
    )
    setToc(items)
    const title = root.querySelector('h1')?.textContent
    document.title = page.route === '/' ? 'free-ran-ue' : `${title ?? page.title} - free-ran-ue`
    // a language switch re-renders the same page: keep the reading position
    if (shownRoute.current === page.route) return
    shownRoute.current = page.route
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) target.scrollIntoView({ block: 'start' })
    else window.scrollTo({ top: 0 })
    // `hash` is intentionally read only once per page load
  }, [page.route])

  useEffect(() => {
    if (!hash) return
    const el = document.getElementById(decodeURIComponent(hash.slice(1)))
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])

  return (
    <div className="doc-shell">
      <ReadingProgress />
      <div className={`drawer-scrim${navOpen ? ' is-open' : ''}`} onClick={() => setNavOpen(false)} />
      <Sidebar page={page} open={navOpen} />

      <main className="doc-main" id="content">
        <div className="doc-topbar">
          <nav className="breadcrumbs" aria-label={t.doc.breadcrumb}>
            <Link to={fileToRoute(page.section.file)}>
              {sectionTitle(t, page.section.id, page.section.title)}
            </Link>
            {page.trail.map((crumb) => (
              <span key={crumb}>
                <Icon name="chevron" size={12} />
                {navLabel(t, page.section.id, crumb)}
              </span>
            ))}
          </nav>
          {alt && (
            <div className="lang-switch" role="group" aria-label={t.doc.bookLanguage}>
              {lang === 'en' ? <span className="is-active">EN</span> : <Link to={alt.route}>EN</Link>}
              {lang === 'zh' ? <span className="is-active">中文</span> : <Link to={alt.route}>中文</Link>}
            </div>
          )}
        </div>

        <article ref={article} className={`markdown section-${page.section.id}`}>
          <Suspense key={`${page.route}:${zh ? 'zh' : 'en'}`} fallback={<Skeleton />}>
            {Page && <Page />}
            <Ready onReady={onReady} />
          </Suspense>
        </article>

        <div className="doc-actions">
          <a
            href={`${SITE_REPO}/edit/main/src/${zh ? 'pages-zh' : 'pages'}/${page.file}.tsx`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="edit" /> {t.doc.edit}
          </a>
        </div>

        <Pager route={page.route} />
      </main>

      <Toc items={toc} />
    </div>
  )
}
