import { StrictMode, lazy, type ComponentType } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { detectLang } from './i18n'
import { PagesContext, pageKey, zhPageKey, type PageModule, type PageRegistry } from './content/pages'
import './styles/index.css'

const modules = {
  ...import.meta.glob<PageModule>('./pages/**/*.tsx'),
  ...import.meta.glob<PageModule>('./pages-zh/**/*.tsx'),
}
const cache = new Map<string, ComponentType>()

const registry: PageRegistry = {
  get(id, lang) {
    const key = lang === 'zh' && modules[zhPageKey(id)] ? zhPageKey(id) : pageKey(id)
    const load = modules[key]
    if (!load) return undefined
    let C = cache.get(key)
    if (!C) {
      C = lazy(load)
      cache.set(key, C)
    }
    return C
  },
  hasZh: (id) => zhPageKey(id) in modules,
}

// Prerendered HTML is English: hydrate it only when English is wanted, otherwise render fresh.
const lang = detectLang()

const app = (
  <StrictMode>
    <PagesContext.Provider value={registry}>
      <BrowserRouter>
        <App initialLang={lang} />
      </BrowserRouter>
    </PagesContext.Provider>
  </StrictMode>
)

const root = document.getElementById('root')!
if (lang === 'en' && root.firstElementChild?.classList.contains('app')) hydrateRoot(root, app)
else createRoot(root).render(app)
