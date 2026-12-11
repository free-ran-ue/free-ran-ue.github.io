import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { useI18n } from '@/i18n'

export function NotFound() {
  const { t } = useI18n()
  useEffect(() => {
    document.title = t.notFound.docTitle
  }, [t])
  return (
    <main className="not-found">
      <div className="nf-code" aria-hidden="true">
        404
      </div>
      <p className="nf-kicker">{t.notFound.kicker}</p>
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.text}</p>
      <Link to="/" className="btn btn-primary">
        <Icon name="arrowLeft" /> {t.notFound.back}
      </Link>
    </main>
  )
}
