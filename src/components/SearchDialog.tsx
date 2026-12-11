import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadSearchIndex, searchIndex, type SearchEntry } from '@/lib/search'
import { Icon } from '@/components/Icon'
import { sectionTitle, useI18n, type Dict } from '@/i18n'

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  return <>{text.split(re).map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part))}</>
}

/** Result's section label in the UI language; the bilingual book keeps its own label. */
const sectionLabel = (t: Dict, r: SearchEntry) =>
  !r.sectionId
    ? t.search.home
    : r.sectionId === '5g-core-book'
      ? r.section
      : sectionTitle(t, r.sectionId, r.section)

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const { t, lang } = useI18n()
  const [index, setIndex] = useState<SearchEntry[]>()
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    input.current?.focus()
    void loadSearchIndex(lang).then(setIndex)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const { results, terms } = useMemo(() => searchIndex(index ?? [], query), [index, query])
  useEffect(() => setCursor(0), [query])
  useEffect(() => {
    list.current?.querySelector('.is-cursor')?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  const go = (r: SearchEntry) => {
    onClose()
    navigate(r.route + (r.id ? `#${r.id}` : ''))
  }

  return (
    <div className="search-overlay" onMouseDown={onClose}>
      <div
        className="search-panel"
        role="dialog"
        aria-label={t.search.dialog}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="search-input">
          <Icon name="search" size={18} />
          <input
            ref={input}
            value={query}
            placeholder={t.search.placeholder}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setCursor((c) => Math.min(c + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setCursor((c) => Math.max(c - 1, 0))
              } else if (e.key === 'Enter' && results[cursor]) go(results[cursor])
            }}
          />
          <kbd>Esc</kbd>
        </div>

        <ul className="search-results" ref={list}>
          {!index && <li className="search-empty">{t.search.indexing}</li>}
          {index && query.trim() && results.length === 0 && (
            <li className="search-empty">{t.search.noResults(query)}</li>
          )}
          {index && !query.trim() && (
            <li className="search-empty">{t.search.hint(new Set(index.map((e) => e.route)).size)}</li>
          )}
          {results.map((r, i) => (
            <li
              key={`${r.route}#${r.id}`}
              className={i === cursor ? 'is-cursor' : undefined}
              onMouseEnter={() => setCursor(i)}
            >
              <button type="button" onClick={() => go(r)}>
                <span className="sr-section">{sectionLabel(t, r)}</span>
                <span className="sr-title">
                  <Highlight text={r.pageTitle} terms={terms} />
                  {r.heading !== r.pageTitle && (
                    <>
                      <span className="sr-sep">›</span>
                      <Highlight text={r.heading} terms={terms} />
                    </>
                  )}
                </span>
                {r.snippet && (
                  <span className="sr-snippet">
                    <Highlight text={r.snippet} terms={terms} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
