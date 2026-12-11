/**
 * Client-side full-text search. The index is built lazily (first time the search
 * dialog opens) by rendering every page module to static markup and splitting it
 * at its headings.
 */
import { createElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { flatPages, fileToRoute, HOME_FILE } from '@/content/nav'
import type { PageModule } from '@/content/pages'
import { I18nProvider, type Lang } from '@/i18n'

export interface SearchEntry {
  route: string
  id: string
  section: string
  /** `NavSection.id`; empty for the home page */
  sectionId: string
  pageTitle: string
  heading: string
  text: string
  /** filled per query */
  snippet?: string
}

const cached = new Map<Lang, Promise<SearchEntry[]>>()

/** Index of the pages as shown in `lang`: Chinese translations where they exist. */
export function loadSearchIndex(lang: Lang): Promise<SearchEntry[]> {
  let index = cached.get(lang)
  if (!index) cached.set(lang, (index = build(lang)))
  return index
}

const enModules = import.meta.glob<PageModule>('../pages/**/*.tsx')
const zhModules = import.meta.glob<PageModule>('../pages-zh/**/*.tsx')

async function build(lang: Lang): Promise<SearchEntry[]> {
  const { renderToStaticMarkup } = await import('react-dom/server')
  const files = [HOME_FILE, ...new Set(flatPages.map((p) => p.file))]
  const entries: SearchEntry[] = []

  await Promise.all(
    files.map(async (file) => {
      const load =
        (lang === 'zh' && zhModules[`../pages-zh/${file}.tsx`]) || enModules[`../pages/${file}.tsx`]
      if (!load) return
      const mod = await load()
      const html = renderToStaticMarkup(
        createElement(I18nProvider, {
          initial: lang,
          children: createElement(MemoryRouter, null, createElement(mod.default)),
        }),
      )
      const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
      doc.querySelectorAll('.heading-anchor, .code-head, .callout-title').forEach((n) => n.remove())
      doc.body
        .querySelectorAll('p, li, td, th, div, pre, h1, h2, h3, h4, aside, br')
        .forEach((n) => n.after(' '))
      const page = flatPages.find((p) => p.file === file)
      const section =
        page?.trail[0] === '中文' || page?.trail[0] === 'English'
          ? `${page.section.title} · ${page.trail[0]}`
          : (page?.section.title ?? 'Home')
      const pageTitle = mod.title || page?.title || 'free-ran-ue'
      const route = fileToRoute(file)
      const sectionId = page?.section.id ?? ''

      let cur: SearchEntry = { route, id: '', section, sectionId, pageTitle, heading: pageTitle, text: '' }
      const flush = () => {
        cur.text = cur.text.replace(/\s+/g, ' ').trim()
        if (cur.text || cur.id) entries.push(cur)
      }
      for (const node of [...doc.body.children]) {
        if (/^H[1-3]$/.test(node.tagName)) {
          flush()
          cur = {
            route,
            id: node.tagName === 'H1' ? '' : node.id,
            section,
            sectionId,
            pageTitle,
            heading: node.textContent?.trim() ?? '',
            text: '',
          }
        } else cur.text += ` ${node.textContent ?? ''} `
      }
      flush()
    }),
  )
  return entries
}

export function searchIndex(
  index: SearchEntry[],
  query: string,
): { results: SearchEntry[]; terms: string[] } {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return { results: [], terms }
  const scored: { e: SearchEntry; score: number }[] = []
  for (const e of index) {
    const title = e.pageTitle.toLowerCase()
    const heading = e.heading.toLowerCase()
    const text = e.text.toLowerCase()
    let score = 0
    let all = true
    for (const t of terms) {
      const inTitle = title.includes(t)
      const inHeading = heading.includes(t)
      const inText = text.includes(t)
      if (!inTitle && !inHeading && !inText) {
        all = false
        break
      }
      score +=
        (inTitle ? 6 : 0) +
        (inHeading ? 10 : 0) +
        (inText ? 1 + Math.min(4, text.split(t).length - 1) * 0.5 : 0)
    }
    if (!all) continue
    if (!e.id) score += 2
    scored.push({ e, score })
  }
  scored.sort((a, b) => b.score - a.score)
  const results = scored.slice(0, 30).map(({ e }) => {
    const lower = e.text.toLowerCase()
    const pos = Math.max(
      0,
      ...terms
        .map((t) => lower.indexOf(t))
        .filter((i) => i >= 0)
        .slice(0, 1),
    )
    const start = Math.max(0, pos - 60)
    const snippet =
      (start > 0 ? '…' : '') + e.text.slice(start, start + 180) + (start + 180 < e.text.length ? '…' : '')
    return { ...e, snippet }
  })
  return { results, terms }
}
