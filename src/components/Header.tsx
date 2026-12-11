import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sections, fileToRoute } from '@/content/nav'
import { useTheme } from '@/lib/theme'
import { useUi, GITHUB_REPO } from '@/lib/ui'
import { DICTS, isBookRoute, sectionTitle, useI18n } from '@/i18n'
import { Icon } from '@/components/Icon'
import logo from '@/assets/brand/logo-192.png'

/** URL prefix that marks a top-level section as active. */
const sectionPrefix = (file: string) => `/${file.split('/')[0]}/`

export function Header() {
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  const { lang, setLang, t } = useI18n()
  const { setSearchOpen, navOpen, setNavOpen } = useUi()
  const [scrolled, setScrolled] = useState(false)
  const isDoc = pathname !== '/'
  const other = lang === 'en' ? 'zh' : 'en'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled || isDoc ? ' is-solid' : ''}`}>
      <div className="header-inner">
        <button
          type="button"
          className="icon-btn menu-btn"
          aria-label={t.header.toggleNav}
          aria-expanded={navOpen}
          onClick={() => setNavOpen(!navOpen)}
        >
          <Icon name={navOpen ? 'close' : 'menu'} size={18} />
        </button>

        <Link to="/" className="brand" aria-label={t.header.home}>
          <img src={logo} alt="" width={34} height={34} />
          <span className="brand-name">free-ran-ue</span>
          <span className="brand-tag">RAN · UE SIM</span>
        </Link>

        <nav className="top-nav" aria-label={t.header.mainNav}>
          {sections.map((s) => {
            const active = pathname.startsWith(sectionPrefix(s.file))
            return (
              <Link key={s.id} to={fileToRoute(s.file)} className={active ? 'is-active' : undefined}>
                {sectionTitle(t, s.id, s.title)}
              </Link>
            )
          })}
        </nav>

        <div className="header-actions">
          <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)}>
            <Icon name="search" />
            <span>{t.header.searchDocs}</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            type="button"
            className="icon-btn search-mobile"
            aria-label={t.header.search}
            onClick={() => setSearchOpen(true)}
          >
            <Icon name="search" size={18} />
          </button>
          {/* The 5G Core Book is bilingual and has its own EN / 中文 switch. */}
          {!isBookRoute(pathname) && (
            <button
              type="button"
              className="icon-btn lang-btn"
              aria-label={DICTS[other].lang.switchTo}
              title={DICTS[other].lang.switchTo}
              onClick={() => setLang(other)}
            >
              <Icon name="globe" size={16} />
              <span>{DICTS[other].lang.short}</span>
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            aria-label={theme === 'dark' ? t.header.toLight : t.header.toDark}
            onClick={toggle}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          <a
            className="icon-btn gh-link"
            href={GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.header.github}
          >
            <Icon name="github" size={18} />
          </a>
        </div>
      </div>
      {navOpen && !isDoc && (
        <nav className="mobile-menu" aria-label={t.header.mainNav}>
          {sections.map((s) => (
            <Link key={s.id} to={fileToRoute(s.file)} onClick={() => setNavOpen(false)}>
              {sectionTitle(t, s.id, s.title)}
              <Icon name="arrowRight" />
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
