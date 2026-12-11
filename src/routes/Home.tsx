import { Suspense, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { sections, fileToRoute, flatPages, type NavSection } from '@/content/nav'
import { usePages } from '@/content/pages'
import { GITHUB_REPO } from '@/lib/ui'
import { Icon, type IconName } from '@/components/Icon'
import { NetworkTopology } from '@/components/NetworkTopology'

const CAPABILITIES = [
  'UE Registration',
  'PDU Session',
  'NR-DC',
  'Xn Handover',
  'N2 Handover',
  'Userspace GTP-U',
  'Multiple UEs',
  'Namespace',
  'Docker',
  'Helm',
]

const SECTION_ICON: Record<string, IconName> = {
  'user-guide': 'terminal',
  'design-document': 'cpu',
  '5g-core-book': 'book',
  contributors: 'users',
}

const QUICKSTART: { kind: 'cmd' | 'comment'; text: string }[] = [
  { kind: 'comment', text: '# Clone and build' },
  { kind: 'cmd', text: 'git clone https://github.com/free-ran-ue/free-ran-ue.git' },
  { kind: 'cmd', text: 'cd free-ran-ue && make' },
  { kind: 'comment', text: '# Start gNB, UE and the console' },
  { kind: 'cmd', text: './build/free-ran-ue gnb -c config/gnb.yaml' },
  { kind: 'cmd', text: './build/free-ran-ue ue -c config/ue.yaml' },
  { kind: 'cmd', text: './build/free-ran-ue console -c config/console.yaml' },
]

function SectionCard({ section, index }: { section: NavSection; index: number }) {
  const pages = flatPages.filter((p) => p.section === section)
  const count = new Set(pages.map((p) => p.route)).size
  const highlights = pages.filter((p) => p.route !== fileToRoute(section.file)).slice(0, 4)
  return (
    <Link to={fileToRoute(section.file)} className="explore-card">
      <div className="explore-head">
        <span className="explore-icon">
          <Icon name={SECTION_ICON[section.id] ?? 'layers'} size={22} />
        </span>
        <span className="explore-index">0{index + 1}</span>
      </div>
      <h3>{section.title}</h3>
      <p>{section.blurb}</p>
      {section.id !== 'contributors' && (
        <ul>
          {highlights.map((p) => (
            <li key={p.route}>{p.title}</li>
          ))}
        </ul>
      )}
      <div className="explore-foot">
        <span>
          {count} {count === 1 ? 'page' : 'pages'}
        </span>
        <span className="explore-go">
          Open <Icon name="arrowRight" />
        </span>
      </div>
    </Link>
  )
}

export function Home() {
  const HomeContent = usePages().get('index')

  useEffect(() => {
    document.title = 'free-ran-ue — RAN/UE Simulation Tool'
    window.scrollTo({ top: 0 })
  }, [])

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
              <span className="pulse-dot" /> Open-source 5G RAN/UE Simulator
            </span>
            <p className="hero-title">
              <span className="grad-text">free-ran-ue</span>
            </p>
            <p className="hero-lead">
              A next-generation RAN/UE simulator for <strong>free5GC</strong> — with <strong>NR-DC</strong>,{' '}
              <strong>Xn / N2 handover</strong> and a <strong>userspace GTP-U</strong> data plane.
            </p>
            <div className="hero-ctas">
              <Link to="/doc-user-guide/" className="btn btn-primary">
                Get Started <Icon name="arrowRight" />
              </Link>
              <Link to="/doc-5g-core-book/en/" className="btn btn-ghost">
                <Icon name="book" /> 5G Core Book
              </Link>
              <a href={GITHUB_REPO} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
                <Icon name="github" /> GitHub
              </a>
            </div>
            <ul className="capabilities" aria-label="Capabilities">
              {CAPABILITIES.map((c) => (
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
                  <span>Control plane</span>
                  <strong>NGAP · NAS</strong>
                </div>
                <div>
                  <span>Data plane</span>
                  <strong>GTP-U (userspace)</strong>
                </div>
                <div>
                  <span>Mobility</span>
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
          <span className="kicker">// 01 · overview</span>
        </div>
        <div className="home-about markdown">
          <Suspense fallback={null}>{HomeContent && <HomeContent />}</Suspense>
        </div>
      </section>

      {/* ------------------------------------------------------ quickstart */}
      <section className="home-section quickstart">
        <div className="quickstart-copy">
          <span className="kicker">// 02 · quick start</span>
          <h2>From clone to connected UE in a few commands.</h2>
          <p>
            Build a single binary, point the gNB and UE at your free5GC core, and watch the PDU session come
            up. Prefer one host? <Link to="/doc-user-guide/13-frush/">frush</Link> starts the core network and
            gNB/UE together, and the <Link to="/doc-user-guide/03-namespace-free-ran-ue/">namespace</Link>{' '}
            guides keep everything on a single machine.
          </p>
          <Link to="/doc-user-guide/02-free-ran-ue/" className="btn btn-primary">
            Read the setup guide <Icon name="arrowRight" />
          </Link>
        </div>
        <div className="terminal" role="img" aria-label="Quick start commands">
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
                {l.text}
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
          <span className="kicker">// 03 · explore</span>
          <h2>Everything you need to run a 5G lab.</h2>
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
          <h2>Ready to bring up your first gNB?</h2>
          <p>Follow the User Guide, or contribute on GitHub — pull requests are welcome.</p>
          <div className="hero-ctas">
            <Link to="/doc-user-guide/" className="btn btn-primary">
              Open User Guide <Icon name="arrowRight" />
            </Link>
            <Link to="/doc-contributors/" className="btn btn-ghost">
              <Icon name="users" /> Contributors
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
