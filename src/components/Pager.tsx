import { Link } from 'react-router-dom'
import { neighbours } from '@/content/nav'
import { Icon } from '@/components/Icon'

export function Pager({ route }: { route: string }) {
  const { prev, next } = neighbours(route)
  if (!prev && !next) return null
  return (
    <nav className="pager" aria-label="Pagination">
      {prev ? (
        <Link to={prev.route} className="pager-card is-prev">
          <span className="pager-label">
            <Icon name="arrowLeft" /> Previous
          </span>
          <span className="pager-title">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link to={next.route} className="pager-card is-next">
          <span className="pager-label">
            Next <Icon name="arrowRight" />
          </span>
          <span className="pager-title">{next.title}</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
