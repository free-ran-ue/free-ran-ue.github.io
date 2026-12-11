/**
 * Building blocks for documentation pages (`src/pages/**`).
 * Pages are plain TSX: headings, paragraphs and lists are ordinary JSX elements,
 * richer pieces use the components below.
 */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { highlight } from '@/lib/highlight'
import { useTheme } from '@/lib/theme'
import { Icon } from '@/components/Icon'
import { useI18n } from '@/i18n'

/* ------------------------------------------------------------------ links */

const EXTERNAL = /^(https?:|mailto:|\/\/)/i

export function A({
  href,
  children,
  ...rest
}: {
  href: string
  children?: ReactNode
  title?: string
  className?: string
}) {
  if (EXTERNAL.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  }
  if (href.startsWith('#')) {
    return (
      <a
        href={href}
        {...rest}
        onClick={(e) => {
          const el = document.getElementById(decodeURIComponent(href.slice(1)))
          if (!el) return
          e.preventDefault()
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          history.replaceState(null, '', href)
        }}
      >
        {children}
      </a>
    )
  }
  return (
    <Link to={href} {...rest}>
      {children}
    </Link>
  )
}

/** A clickable feature card: a short title and a one-line description. */
export function FeatureCard({ to, title, children }: { to: string; title: string; children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <li
      className="feature-card"
      role="link"
      tabIndex={0}
      onClick={() => navigate(to)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') navigate(to)
      }}
    >
      <strong className="feature-title">{title}</strong>
      <span className="feature-desc">{children}</span>
      <span className="feature-go" aria-hidden="true">
        <Icon name="arrowRight" />
      </span>
    </li>
  )
}

/* --------------------------------------------------------------- headings */

function Heading({ as: Tag, id, children }: { as: 'h2' | 'h3' | 'h4'; id: string; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <Tag id={id} className="doc-heading">
      {children}
      <a className="heading-anchor" href={`#${id}`} aria-label={t.doc.permalink}>
        #
      </a>
    </Tag>
  )
}

export const H2 = (p: { id: string; children: ReactNode }) => <Heading as="h2" {...p} />
export const H3 = (p: { id: string; children: ReactNode }) => <Heading as="h3" {...p} />
export const H4 = (p: { id: string; children: ReactNode }) => <Heading as="h4" {...p} />

/* --------------------------------------------------------------- callouts */

const CALLOUT_ICON: Record<string, Parameters<typeof Icon>[0]['name']> = {
  note: 'info',
  tip: 'bolt',
  important: 'star',
  caution: 'alert',
  warning: 'alert',
}

export function Callout({ type, children }: { type: string; children: ReactNode }) {
  const kind = type.toLowerCase()
  return (
    <aside className={`callout callout-${kind}`}>
      <div className="callout-title">
        <Icon name={CALLOUT_ICON[kind] ?? 'info'} />
        <span>{type}</span>
      </div>
      <div className="callout-body">{children}</div>
    </aside>
  )
}

/* ------------------------------------------------------------ code blocks */

export function CodeBlock({ lang, code }: { lang?: string; code: string }) {
  const [copied, setCopied] = useState(false)
  const { t } = useI18n()
  const html = useMemo(() => highlight(code, lang), [code, lang])
  const label = lang ?? 'text'
  return (
    <div className="code-block" data-lang={label}>
      <div className="code-head">
        <span className="code-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="code-lang">{label}</span>
        <button
          type="button"
          className={`code-copy${copied ? ' is-copied' : ''}`}
          onClick={() => {
            void navigator.clipboard.writeText(code).then(() => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1600)
            })
          }}
        >
          <Icon name={copied ? 'check' : 'copy'} />
          {copied ? t.doc.copied : t.doc.copy}
        </button>
      </div>
      <pre>
        <code className={`hljs language-${label}`} dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  )
}

/* ---------------------------------------------------------------- mermaid */

export function Mermaid({ chart }: { chart: string }) {
  const { theme } = useTheme()
  const { t } = useI18n()
  const id = `mmd-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const ref = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState<string>()
  const [zoom, setZoom] = useState(false)

  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])

  useEffect(() => {
    let cancelled = false
    void import('mermaid').then(async ({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'loose',
        theme: 'base',
        fontFamily: 'Inter Variable, system-ui, sans-serif',
        flowchart: { useMaxWidth: true, htmlLabels: true },
        themeVariables:
          theme === 'dark'
            ? {
                darkMode: true,
                background: 'transparent',
                primaryColor: '#dbeafe',
                primaryTextColor: '#0b1a33',
                nodeTextColor: '#0b1a33',
                primaryBorderColor: '#38bdf8',
                textColor: '#cfe3ff',
                lineColor: '#7dd3fc',
                secondaryColor: '#14213d',
                tertiaryColor: '#0b1324',
                edgeLabelBackground: '#0b1324',
              }
            : {
                primaryColor: '#e0f2fe',
                primaryTextColor: '#0b2545',
                nodeTextColor: '#0b2545',
                textColor: '#0b2545',
                primaryBorderColor: '#0369a1',
                lineColor: '#0369a1',
                edgeLabelBackground: '#ffffff',
              },
      })
      const { svg } = await mermaid.render(`${id}-${theme}`, chart)
      if (!cancelled) setSvg(svg)
    })
    return () => {
      cancelled = true
    }
  }, [chart, theme, id])

  return (
    <>
      <div
        className={`mermaid-block${svg ? ' is-ready' : ''}`}
        ref={ref}
        role={svg ? 'button' : undefined}
        tabIndex={svg ? 0 : undefined}
        title={svg ? t.doc.enlarge : undefined}
        onClick={() => svg && setZoom(true)}
        onKeyDown={(e) => svg && e.key === 'Enter' && setZoom(true)}
      >
        {svg ? (
          <div className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <pre className="mermaid-fallback">{chart}</pre>
        )}
        {svg && (
          <span className="mermaid-zoom" aria-hidden="true">
            <Icon name="search" size={13} /> {t.doc.enlargeShort}
          </span>
        )}
      </div>
      {zoom &&
        svg &&
        createPortal(
          <div className="lightbox lightbox-diagram" role="dialog" onClick={() => setZoom(false)}>
            <div className="mermaid-svg" dangerouslySetInnerHTML={{ __html: svg }} />
            <button type="button" className="lightbox-close" aria-label={t.doc.close}>
              <Icon name="close" />
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}

/* ----------------------------------------------------------------- images */

export function Img({
  src,
  alt,
  width,
  height,
}: {
  src: string
  alt?: string
  width?: string
  height?: string
}) {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <img
        className="doc-img"
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        onClick={() => setOpen(true)}
      />
      {open &&
        createPortal(
          <div className="lightbox" role="dialog" aria-label={alt} onClick={() => setOpen(false)}>
            <img src={src} alt={alt} />
            <button type="button" className="lightbox-close" aria-label={t.doc.close}>
              <Icon name="close" />
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}

/* ----------------------------------------------------------------- tables */

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="table-wrap">
      <table>{children}</table>
    </div>
  )
}
