import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fileToRoute, sections, type FlatPage, type NavItem } from '@/content/nav'
import { Icon } from '@/components/Icon'

const contains = (item: NavItem, route: string): boolean =>
  item.kind === 'page' ? fileToRoute(item.file) === route : item.children.some((c) => contains(c, route))

function Group({
  item,
  route,
  depth,
}: {
  item: Extract<NavItem, { kind: 'group' }>
  route: string
  depth: number
}) {
  const [open, setOpen] = useState(() => depth === 0 || contains(item, route))
  return (
    <li className={`nav-group depth-${depth}${open ? ' is-open' : ''}`}>
      <button type="button" className="nav-group-title" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="chevron" size={12} className="nav-caret" />
        <span>{item.title}</span>
      </button>
      {open && <Items items={item.children} route={route} depth={depth + 1} />}
    </li>
  )
}

function Items({ items, route, depth }: { items: NavItem[]; route: string; depth: number }) {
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
              {item.title}
            </Link>
          </li>
        ) : (
          <Group key={item.title} item={item} route={route} depth={depth} />
        ),
      )}
    </ul>
  )
}

export function Sidebar({ page, open }: { page: FlatPage; open: boolean }) {
  const { section } = page
  return (
    <aside className={`doc-sidebar${open ? ' is-open' : ''}`} aria-label={`${section.title} navigation`}>
      <div className="sidebar-inner">
        <nav className="sidebar-sections" aria-label="Sections">
          {sections.map((s) => (
            <Link key={s.id} to={fileToRoute(s.file)} className={s === section ? 'is-active' : undefined}>
              {s.title}
            </Link>
          ))}
        </nav>
        <div className="sidebar-head">
          <span className="sidebar-kicker">// section</span>
          <span className="sidebar-title">{section.title}</span>
        </div>
        <Items key={section.id} items={section.children} route={page.route} depth={0} />
      </div>
    </aside>
  )
}
