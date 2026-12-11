import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sections, fileToRoute } from '@/content/nav'
import { useTheme } from '@/lib/theme'
import { useUi, GITHUB_REPO } from '@/lib/ui'
import { Icon } from '@/components/Icon'
import logo from '@/assets/brand/logo-192.png'

/** URL prefix that marks a top-level section as active. */
const sectionPrefix = (file: string) => `/${file.split('/')[0]}/`

export function Header() {
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  const { setSearchOpen, navOpen, setNavOpen } = useUi()
  const [scrolled, setScrolled] = useState(false)
  const isDoc = pathname !== '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled || isDoc ? ' is-solid' : ''}`}>
      <div className="header-inner">
        {
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label="Toggle navigation"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(!navOpen)}
          >
            <Icon name={navOpen ? 'close' : 'menu'} size={18} />
          </button>
        }

        <Link to="/" className="brand" aria-label="free-ran-ue home">
          <img src={logo} alt="" width={34} height={34} />
          <span className="brand-name">free-ran-ue</span>
          <span className="brand-tag">RAN · UE SIM</span>
        </Link>

        <nav className="top-nav" aria-label="Main">
          {sections.map((s) => {
            const active = pathname.startsWith(sectionPrefix(s.file))
            return (
              <Link key={s.id} to={fileToRoute(s.file)} className={active ? 'is-active' : undefined}>
                {s.title}
              </Link>
            )
          })}
        </nav>

        <div className="header-actions">
          <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)}>
            <Icon name="search" />
            <span>Search docs…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            type="button"
            className="icon-btn search-mobile"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
          >
            <Icon name="search" size={18} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggle}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          <a
            className="icon-btn"
            href={GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
          >
            <Icon name="github" size={18} />
          </a>
        </div>
      </div>
      {navOpen && !isDoc && (
        <nav className="mobile-menu" aria-label="Main">
          {sections.map((s) => (
            <Link key={s.id} to={fileToRoute(s.file)} onClick={() => setNavOpen(false)}>
              {s.title}
              <Icon name="arrowRight" />
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
