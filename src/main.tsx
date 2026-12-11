import { StrictMode, lazy, type ComponentType } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { PagesContext, pagePath, type PageModule, type PageRegistry } from './content/pages'
import './styles/index.css'

const modules = import.meta.glob<PageModule>('./pages/**/*.tsx')
const cache = new Map<string, ComponentType>()

const registry: PageRegistry = {
  get(id) {
    const key = pagePath(id).replace('../', './')
    const load = modules[key]
    if (!load) return undefined
    let C = cache.get(id)
    if (!C) {
      C = lazy(load)
      cache.set(id, C)
    }
    return C
  },
}

const app = (
  <StrictMode>
    <PagesContext.Provider value={registry}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PagesContext.Provider>
  </StrictMode>
)

const root = document.getElementById('root')!
if (root.firstElementChild?.classList.contains('app')) hydrateRoot(root, app)
else createRoot(root).render(app)
