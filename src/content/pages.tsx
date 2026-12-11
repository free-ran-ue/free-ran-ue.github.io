import { createContext, useContext, type ComponentType } from 'react'
import type { Lang } from '@/i18n'

export interface PageModule {
  default: ComponentType
  title: string
}

/**
 * Resolves a page id (see `nav.ts`) to a renderable component: lazy on the client, eager when
 * prerendering. With `lang === 'zh'` the translation in `src/pages-zh/<id>.tsx` is used when it
 * exists, otherwise the English page.
 */
export interface PageRegistry {
  get(id: string, lang?: Lang): ComponentType | undefined
  /** Whether `src/pages-zh/<id>.tsx` exists. */
  hasZh(id: string): boolean
}

export const PagesContext = createContext<PageRegistry>({ get: () => undefined, hasZh: () => false })
export const usePages = () => useContext(PagesContext)

/** glob keys, relative to `src/` */
export const pageKey = (id: string) => `./pages/${id}.tsx`
export const zhPageKey = (id: string) => `./pages-zh/${id}.tsx`
