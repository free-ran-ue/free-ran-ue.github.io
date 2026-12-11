import { Link } from 'react-router-dom'
import { neighbours } from '@/content/nav'
import { Icon } from '@/components/Icon'
import { navLabel, useI18n } from '@/i18n'

export function Pager({ route }: { route: string }) {
  const { prev, next } = neighbours(route)
  const { t } = useI18n()
  if (!prev && !next) return null
  return (
    <nav className="pager" aria-label={t.doc.pagination}>
      {prev ? (
        <Link to={prev.route} className="pager-card is-prev">
          <span className="pager-label">
            <Icon name="arrowLeft" /> {t.doc.previous}
          </span>
          <span className="pager-title">{navLabel(t, prev.section.id, prev.title)}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={next.route} className="pager-card is-next">
          <span className="pager-label">
            {t.doc.next} <Icon name="arrowRight" />
          </span>
          <span className="pager-title">{navLabel(t, next.section.id, next.title)}</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
