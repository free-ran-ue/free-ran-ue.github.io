import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { en, type Dict } from './en'
import { zh } from './zh'

export type Lang = 'en' | 'zh'
export type { Dict }

export const DICTS: Record<Lang, Dict> = { en, zh }
export const LANGS: Lang[] = ['en', 'zh']

const STORAGE_KEY = 'lang'
const BOOK_SECTION = '5g-core-book'

interface I18n {
  lang: Lang
  t: Dict
  setLang: (lang: Lang) => void
}

const I18nContext = createContext<I18n>({ lang: 'en', t: en, setLang: () => {} })

/** Saved choice, else the browser language (any `zh-*` -> 中文), else English. */
export function detectLang(): Lang {
  if (typeof window === 'undefined') return 'en'
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    /* private mode */
  }
  return navigator.languages?.some((l) => l.toLowerCase().startsWith('zh')) ? 'zh' : 'en'
}

export function I18nProvider({ initial = 'en', children }: { initial?: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial)

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* private mode */
    }
  }, [])

  return <I18nContext.Provider value={{ lang, t: DICTS[lang], setLang }}>{children}</I18nContext.Provider>
}

export const useI18n = () => useContext(I18nContext)

/** Translated sidebar / breadcrumb label. The 5G Core Book keeps its own (bilingual) labels. */
export function navLabel(t: Dict, sectionId: string, label: string): string {
  if (sectionId === BOOK_SECTION) return label
  return t.nav[label] ?? label
}

/** Translated top-level section title. */
export function sectionTitle(t: Dict, sectionId: string, fallback: string): string {
  return t.sections[sectionId]?.title ?? fallback
}

export const isBookRoute = (pathname: string) => pathname.startsWith(`/doc-${BOOK_SECTION}/`)
