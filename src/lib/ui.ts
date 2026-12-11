import { createContext, useContext } from 'react'

export interface UiState {
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  /** Mobile documentation drawer. */
  navOpen: boolean
  setNavOpen: (open: boolean) => void
}

export const UiContext = createContext<UiState>({
  searchOpen: false,
  setSearchOpen: () => {},
  navOpen: false,
  setNavOpen: () => {},
})

export const useUi = () => useContext(UiContext)

export const GITHUB_ORG = 'https://github.com/free-ran-ue'
export const GITHUB_REPO = 'https://github.com/free-ran-ue/free-ran-ue'
export const SITE_REPO = 'https://github.com/free-ran-ue/free-ran-ue.github.io'
