import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/Icon'

export function NotFound() {
  useEffect(() => {
    document.title = 'Page not found - free-ran-ue'
  }, [])
  return (
    <main className="not-found">
      <div className="nf-code" aria-hidden="true">
        404
      </div>
      <p className="nf-kicker">// SIGNAL LOST</p>
      <h1>This page has no coverage.</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn btn-primary">
        <Icon name="arrowLeft" /> Back to home
      </Link>
    </main>
  )
}
