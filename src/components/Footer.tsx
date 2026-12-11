import { Link } from 'react-router-dom'
import { sections, fileToRoute } from '@/content/nav'
import { GITHUB_ORG, GITHUB_REPO } from '@/lib/ui'
import { Icon } from '@/components/Icon'
import { sectionTitle, useI18n } from '@/i18n'
import logo from '@/assets/brand/logo-192.png'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <img src={logo} alt="" width={30} height={30} />
            <span className="brand-name">free-ran-ue</span>
          </Link>
          <p>{t.footer.tagline}</p>
          <a className="footer-gh" href={GITHUB_ORG} target="_blank" rel="noopener noreferrer">
            <Icon name="github" /> github.com/free-ran-ue
          </a>
        </div>
        <div className="footer-cols">
          <div>
            <h4>{t.footer.documentation}</h4>
            {sections.map((s) => (
              <Link key={s.id} to={fileToRoute(s.file)}>
                {sectionTitle(t, s.id, s.title)}
              </Link>
            ))}
          </div>
          <div>
            <h4>{t.footer.project}</h4>
            <a href={GITHUB_REPO} target="_blank" rel="noopener noreferrer">
              {t.footer.sourceCode}
            </a>
            <a href={`${GITHUB_REPO}/issues`} target="_blank" rel="noopener noreferrer">
              {t.footer.issues}
            </a>
            <a href="https://free5gc.org/" target="_blank" rel="noopener noreferrer">
              free5GC
            </a>
          </div>
        </div>
      </div>
      <div className="footer-meta">
        <span>{t.footer.copyright}</span>
        <span className="footer-signal" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
    </footer>
  )
}
