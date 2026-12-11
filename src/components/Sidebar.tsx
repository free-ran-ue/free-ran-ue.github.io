import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fileToRoute, sections, type FlatPage, type NavItem } from '@/content/nav'
import { Icon } from '@/components/Icon'
import { navLabel, sectionTitle, useI18n } from '@/i18n'

const contains = (item: NavItem, route: string): boolean =>
  item.kind === 'page' ? fileToRoute(item.file) === route : item.children.some((c) => contains(c, route))

function Group({
  item,
  route,
  depth,
  sectionId,
}: {
  item: Extract<NavItem, { kind: 'group' }>
  route: string
  depth: number
  sectionId: string
}) {
  const { t } = useI18n()
  const [open, setOpen] = useState(() => depth === 0 || contains(item, route))
  return (
    <li className={`nav-group depth-${depth}${open ? ' is-open' : ''}`}>
      <button type="button" className="nav-group-title" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="chevron" size={12} className="nav-caret" />
        <span>{navLabel(t, sectionId, item.title)}</span>
      </button>
      {open && <Items items={item.children} route={route} depth={depth + 1} sectionId={sectionId} />}
    </li>
  )
}

function Items({
  items,
  route,
  depth,
  sectionId,
}: {
  items: NavItem[]
  route: string
  depth: number
  sectionId: string
}) {
  const { t } = useI18n()
  return (
    <ul className="nav-list">
      {items.map((item) =>
        item.kind === 'page' ? (
          <li key={item.file}>
            <Link
              to={fileToRoute(item.file)}
              className={`nav-link${fileToRoute(item.file) === route ? ' is-active' : ''}`}
              aria-current={fileToRoute(item.file) === route ? 'page' : undefined}
            >
              {navLabel(t, sectionId, item.title)}
            </Link>
          </li>
        ) : (
          <Group key={item.title} item={item} route={route} depth={depth} sectionId={sectionId} />
        ),
      )}
    </ul>
  )
}

export function Sidebar({ page, open }: { page: FlatPage; open: boolean }) {
  const { section } = page
  const { t } = useI18n()
  const title = sectionTitle(t, section.id, section.title)
  return (
    <aside className={`doc-sidebar${open ? ' is-open' : ''}`} aria-label={t.doc.navigation(title)}>
      <div className="sidebar-inner">
        <nav className="sidebar-sections" aria-label={t.doc.sections}>
          {sections.map((s) => (
            <Link key={s.id} to={fileToRoute(s.file)} className={s === section ? 'is-active' : undefined}>
              {sectionTitle(t, s.id, s.title)}
            </Link>
          ))}
        </nav>
        <div className="sidebar-head">
          <span className="sidebar-kicker">{t.doc.sectionLabel}</span>
          <span className="sidebar-title">{title}</span>
        </div>
        <Items
          key={section.id}
          items={section.children}
          route={page.route}
          depth={0}
          sectionId={section.id}
        />
      </div>
    </aside>
  )
}
