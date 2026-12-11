/** Used at build time only (scripts/prerender.ts) to render every route to static HTML. */
import { StrictMode, createElement } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'
import { I18nProvider, type Lang } from './i18n'
import { PagesContext, pageKey, zhPageKey, type PageModule, type PageRegistry } from './content/pages'
import { HOME_FILE, allNavFiles, flatPages, findPage } from './content/nav'

const modules = {
  ...import.meta.glob<PageModule>('./pages/**/*.tsx', { eager: true }),
  ...import.meta.glob<PageModule>('./pages-zh/**/*.tsx', { eager: true }),
}
const mod = (id: string, lang?: Lang) => (lang === 'zh' && modules[zhPageKey(id)]) || modules[pageKey(id)]

const registry: PageRegistry = {
  get: (id, lang) => mod(id, lang)?.default,
  hasZh: (id) => zhPageKey(id) in modules,
}

const idsUnder = (dir: string) =>
  Object.keys(modules)
    .filter((k) => k.startsWith(`./${dir}/`))
    .map((k) => k.slice(dir.length + 3).replace(/\.tsx$/, ''))

export const routes = ['/', ...new Set(flatPages.map((p) => p.route))]
export const navIds = [...new Set(allNavFiles())]
export const pageIds = idsUnder('pages')
export const zhPageIds = idsUnder('pages-zh')

/** One page's body on its own (no layout), in the given language — used to compare EN and ZH. */
export function renderPage(id: string, lang: Lang): string {
  const Page = mod(id, lang)!.default
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      initial: lang,
      children: createElement(StaticRouter, { location: '/' }, createElement(Page)),
    }),
  )
}

export function render(url: string): { html: string; title: string; description: string } {
  const page = findPage(url)
  const id = page?.file ?? HOME_FILE
  const html = renderToString(
    <StrictMode>
      <PagesContext.Provider value={registry}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </PagesContext.Provider>
    </StrictMode>,
  )
  const title =
    url === '/' ? 'free-ran-ue — RAN/UE Simulation Tool' : `${mod(id)?.title ?? page?.title} - free-ran-ue`
  return { html, title, description: 'RAN/UE Simulation Tool' }
}
