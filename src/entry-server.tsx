/** Used at build time only (scripts/prerender.ts) to render every route to static HTML. */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { App } from './App'
import { PagesContext, pagePath, type PageModule, type PageRegistry } from './content/pages'
import { HOME_FILE, allNavFiles, flatPages, findPage } from './content/nav'

const modules = import.meta.glob<PageModule>('./pages/**/*.tsx', { eager: true })
const mod = (id: string) => modules[pagePath(id).replace('../', './')]

const registry: PageRegistry = { get: (id) => mod(id)?.default }

export const routes = ['/', ...new Set(flatPages.map((p) => p.route))]
export const navIds = [...new Set(allNavFiles())]
export const pageIds = Object.keys(modules).map((k) => k.replace(/^\.\/pages\//, '').replace(/\.tsx$/, ''))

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
