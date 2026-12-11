import { createContext, useContext, type ComponentType } from 'react'

export interface PageModule {
  default: ComponentType
  title: string
}

/** Resolves a page id (see `nav.ts`) to a renderable component: lazy on the client, eager when prerendering. */
export interface PageRegistry {
  get(id: string): ComponentType | undefined
}

export const PagesContext = createContext<PageRegistry>({ get: () => undefined })
export const usePages = () => useContext(PagesContext)

export const pagePath = (id: string) => `../pages/${id}.tsx`
