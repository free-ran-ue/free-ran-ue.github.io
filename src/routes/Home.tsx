import { Suspense, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { sections, fileToRoute, flatPages, type NavSection } from '@/content/nav'
import { usePages } from '@/content/pages'
import { GITHUB_REPO } from '@/lib/ui'
import { Icon, type IconName } from '@/components/Icon'
import { NetworkTopology } from '@/components/NetworkTopology'
import { navLabel, sectionTitle, useI18n } from '@/i18n'
import { Rich } from '@/i18n/Rich'

const SECTION_ICON: Record<string, IconName> = {
  'user-guide': 'terminal',
  'design-document': 'cpu',
  '5g-core-book': 'book',
  contributors: 'users',
}

/** Terminal lines; `comment` entries name a key of `t.home.terminal`. */
const QUICKSTART: { kind: 'cmd' | 'comment'; text: string }[] = [
  { kind: 'comment', text: 'build' },
  { kind: 'cmd', text: 'git clone https://github.com/free-ran-ue/free-ran-ue.git' },
  { kind: 'cmd', text: 'cd free-ran-ue && make' },
  { kind: 'comment', text: 'start' },
  { kind: 'cmd', text: './build/free-ran-ue gnb -c config/gnb.yaml' },
  { kind: 'cmd', text: './build/free-ran-ue ue -c config/ue.yaml' },
  { kind: 'cmd', text: './build/free-ran-ue console -c config/console.yaml' },
]

function SectionCard({ section, index }: { section: NavSection; index: number }) {
  const pages = flatPages.filter((p) => p.section === section)
  const count = new Set(pages.map((p) => p.route)).size
  const highlights = pages.filter((p) => p.route !== fileToRoute(section.file)).slice(0, 4)
  const { t } = useI18n()
  const copy = t.sections[section.id]
  return (
    <Link to={fileToRoute(section.file)} className="explore-card">
      <div className="explore-head">
        <span className="explore-icon">
          <Icon name={SECTION_ICON[section.id] ?? 'layers'} size={22} />
        </span>
        <span className="explore-index">0{index + 1}</span>
      </div>
      <h3>{sectionTitle(t, section.id, section.title)}</h3>
      <p>{copy?.blurb ?? section.blurb}</p>
      {section.id !== 'contributors' && (
        <ul>
          {highlights.map((p) => (
            <li key={p.route}>{navLabel(t, section.id, p.title)}</li>
          ))}
        </ul>
      )}
      <div className="explore-foot">
        <span>{t.home.pages(count)}</span>
        <span className="explore-go">
          {t.home.open} <Icon name="arrowRight" />
        </span>
      </div>
    </Link>
  )
}

export function Home() {
  const HomeContent = usePages().get('index')
  const { t } = useI18n()
  const h = t.home

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    document.title = h.docTitle
  }, [h])

  return (
    <main className="home">
      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <div className="hero-grid" />
          <div className="hero-orb orb-a" />
          <div className="hero-orb orb-b" />
          <div className="hero-scan" />
        </div>
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="pulse-dot" /> {h.eyebrow}
            </span>
            <p className="hero-title">
              <span className="grad-text">free-ran-ue</span>
            </p>
            <p className="hero-lead">
              <Rich text={h.lead} />
            </p>
            <div className="hero-ctas">
              <Link to="/doc-user-guide/" className="btn btn-primary">
                {h.getStarted} <Icon name="arrowRight" />
              </Link>
              <Link to="/doc-5g-core-book/en/" className="btn btn-ghost">
                <Icon name="book" /> 5G Core Book
              </Link>
              <a href={GITHUB_REPO} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
                <Icon name="github" /> GitHub
              </a>
            </div>
            <ul className="capabilities" aria-label={h.capabilitiesLabel}>
              {h.capabilities.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="hero-visual">
            <div className="console-card">
              <div className="console-bar">
                <span className="code-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="console-path">topology://nr-dc</span>
                <span className="console-live">
                  <span className="pulse-dot" /> LIVE
                </span>
              </div>
              <NetworkTopology />
              <div className="console-stats">
                <div>
                  <span>{h.stats.controlPlane}</span>
                  <strong>NGAP · NAS</strong>
                </div>
                <div>
                  <span>{h.stats.dataPlane}</span>
                  <strong>{h.stats.dataPlaneValue}</strong>
                </div>
                <div>
                  <span>{h.stats.mobility}</span>
                  <strong>Xn · N2 HO</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- about */}
      <section className="home-section">
        <div className="section-head">
          <span className="kicker">{h.overviewKicker}</span>
        </div>
        <div className="home-about markdown">
          <Suspense fallback={null}>{HomeContent && <HomeContent />}</Suspense>
        </div>
      </section>

      {/* ------------------------------------------------------ quickstart */}
      <section className="home-section quickstart">
        <div className="quickstart-copy">
          <span className="kicker">{h.quickstartKicker}</span>
          <h2>{h.quickstartTitle}</h2>
          <p>
            <Rich text={h.quickstartText} />
          </p>
          <Link to="/doc-user-guide/02-free-ran-ue/" className="btn btn-primary">
            {h.quickstartButton} <Icon name="arrowRight" />
          </Link>
        </div>
        <div className="terminal" role="img" aria-label={h.quickstartLabel}>
          <div className="console-bar">
            <span className="code-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="console-path">bash — free-ran-ue</span>
          </div>
          <pre>
            {QUICKSTART.map((l, i) => (
              <span
                key={i}
                className={`t-line t-${l.kind}`}
                style={{ animationDelay: `${0.25 + i * 0.35}s` }}
              >
                {l.kind === 'cmd' && <span className="t-prompt">$ </span>}
                {l.kind === 'comment' ? h.terminal[l.text as keyof typeof h.terminal] : l.text}
                {'\n'}
              </span>
            ))}
            <span
              className="t-line t-cursor"
              style={{ animationDelay: `${0.25 + QUICKSTART.length * 0.35}s` }}
            >
              <span className="t-prompt">$ </span>
              <span className="caret" />
            </span>
          </pre>
        </div>
      </section>

      {/* --------------------------------------------------------- explore */}
      <section className="home-section">
        <div className="section-head">
          <span className="kicker">{h.exploreKicker}</span>
          <h2>{h.exploreTitle}</h2>
        </div>
        <div className="explore-grid">
          {sections.map((s, i) => (
            <SectionCard key={s.id} section={s} index={i} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- cta */}
      <section className="home-cta">
        <div className="cta-inner">
          <Icon name="signal" size={28} />
          <h2>{h.ctaTitle}</h2>
          <p>{h.ctaText}</p>
          <div className="hero-ctas">
            <Link to="/doc-user-guide/" className="btn btn-primary">
              {h.ctaGuide} <Icon name="arrowRight" />
            </Link>
            <Link to="/doc-contributors/" className="btn btn-ghost">
              <Icon name="users" /> {sectionTitle(t, 'contributors', 'Contributors')}
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
