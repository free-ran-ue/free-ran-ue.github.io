import { useEffect, useState } from 'react'
import { Icon } from '@/components/Icon'
import { useI18n } from '@/i18n'

export interface TocItem {
  id: string
  depth: number
  text: string
}

export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string>()
  const { t } = useI18n()

  useEffect(() => {
    if (!items.length) return
    const onScroll = () => {
      let current = items[0].id
      for (const item of items) {
        const el = document.getElementById(item.id)
        if (el && el.getBoundingClientRect().top < 120) current = item.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [items])

  return (
    <aside className="doc-toc" aria-label={t.doc.onThisPage}>
      {items.length > 0 && (
        <div className="toc-inner">
          <div className="toc-title">
            <Icon name="list" /> {t.doc.onThisPage}
          </div>
          <ul>
            {items.map((item) => (
              <li key={item.id} className={`toc-d${item.depth}${active === item.id ? ' is-active' : ''}`}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    history.replaceState(null, '', `#${item.id}`)
                    setActive(item.id)
                  }}
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="toc-top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            ↑ {t.doc.backToTop}
          </button>
        </div>
      )}
    </aside>
  )
}
