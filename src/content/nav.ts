/**
 * Site navigation. This mirrors the former `mkdocs.yml` nav and also lists every
 * User Guide / Design Document sub-page (grouped the same way as their index pages),
 * so that every page is reachable from the sidebar.
 *
 * `file` is the page module path under `src/pages/` without the `.tsx` extension.
 * Every page module must be listed here (checked by `scripts/check-content.ts`).
 */

export interface NavPage {
  kind: 'page'
  title: string
  file: string
}

export interface NavGroup {
  kind: 'group'
  title: string
  children: NavItem[]
}

export type NavItem = NavPage | NavGroup

export interface NavSection {
  id: string
  title: string
  /** Landing file of this top-level section. */
  file: string
  /** Short description used by the home page cards. */
  blurb: string
  children: NavItem[]
}

const p = (title: string, file: string): NavPage => ({ kind: 'page', title, file })
const g = (title: string, children: NavItem[]): NavGroup => ({ kind: 'group', title, children })

export const HOME_FILE = 'index'

export const sections: NavSection[] = [
  {
    id: 'user-guide',
    title: 'User Guide',
    file: 'doc-user-guide/index',
    blurb: 'Install, configure and run gNB / UE, NR-DC, handover, namespaces, Docker and Helm.',
    children: [
      p('Overview', 'doc-user-guide/index'),
      g('Basic Usage', [
        p('free5GC', 'doc-user-guide/01-free5gc'),
        p('free-ran-ue', 'doc-user-guide/02-free-ran-ue'),
        p('Console', 'doc-user-guide/07-console'),
        p('Logger Level', 'doc-user-guide/04-logger-level'),
      ]),
      g('Quick Start', [p('frush', 'doc-user-guide/13-frush')]),
      g('Advanced Feature', [
        p('Static NR-DC', 'doc-user-guide/05-static-nrdc'),
        p('Dynamic NR-DC', 'doc-user-guide/08-dynamic-nrdc'),
        p('Xn Handover', 'doc-user-guide/15-xn-handover'),
        p('N2 Handover', 'doc-user-guide/17-n2-handover'),
        p('Multiple UEs', 'doc-user-guide/12-multi-ue'),
      ]),
      g('Namespace', [
        p('free-ran-ue with Namespace', 'doc-user-guide/03-namespace-free-ran-ue'),
        p('Static NR-DC with Namespace', 'doc-user-guide/06-namespace-static-nrdc'),
        p('Dynamic NR-DC with Namespace', 'doc-user-guide/09-namespace-dynamic-nrdc'),
        p('Xn Handover with Namespace', 'doc-user-guide/16-namespace-xn-handover'),
        p('N2 Handover with Namespace', 'doc-user-guide/18-namespace-n2-handover'),
      ]),
      g('Docker', [
        p('Docker Deployment', 'doc-user-guide/10-docker'),
        p('Docker ULCL Deployment', 'doc-user-guide/11-docker-ulcl'),
      ]),
      g('Kubernetes', [p('Helm Deployment', 'doc-user-guide/14-helm')]),
    ],
  },
  {
    id: 'design-document',
    title: 'Design Document',
    file: 'doc-design-document/index',
    blurb: 'Implementation details: userspace GTP-U, gNB, UE, NR-DC and Xn / N2 handover.',
    children: [
      p('Overview', 'doc-design-document/index'),
      g('Detail Documents', [
        p('Userspace GTP-U', 'doc-design-document/01-userspace-gtp-u'),
        p('gNB(RAN)', 'doc-design-document/02-gnb'),
        p('UE', 'doc-design-document/03-ue'),
        p('Static NR-DC', 'doc-design-document/04-static-nr-dc'),
        p('Dynamic NR-DC', 'doc-design-document/05-dynamic-nr-dc'),
        p('Xn Handover', 'doc-design-document/06-xn-handover'),
        p('N2 Handover', 'doc-design-document/07-n2-handover'),
      ]),
    ],
  },
  {
    id: '5g-core-book',
    title: '5G Core Book',
    file: 'doc-5g-core-book/en/index',
    blurb: '5G Core Easy Learning: free5GC and free-ran-ue — a bilingual book (English / 中文).',
    children: [
      g('English', [
        p('Home & Preface', 'doc-5g-core-book/en/index'),
        p('About the Author', 'doc-5g-core-book/en/author'),
        g('Part I - Foundation and Evolution of 5G Core Network', [
          p(
            'Chapter 1：From 4G to 5G — Evolution of Core Network Architecture',
            'doc-5g-core-book/en/part1-history/chapter1',
          ),
          p(
            'Chapter 2：5G Core Network Overview from 3GPP Perspective',
            'doc-5g-core-book/en/part1-history/chapter2',
          ),
        ]),
        g('Part II - In-Depth Analysis of free5GC Architecture', [
          p(
            'Chapter 3：free5GC Overall Architecture and Module Introduction',
            'doc-5g-core-book/en/part2-free5gc/chapter3',
          ),
          p('Chapter 4：AMF Deep Dive', 'doc-5g-core-book/en/part2-free5gc/chapter4'),
          p('Chapter 5：SMF, UPF and User Plane Procedures', 'doc-5g-core-book/en/part2-free5gc/chapter5'),
          p('Chapter 6：Other Network Functions', 'doc-5g-core-book/en/part2-free5gc/chapter6'),
          p('Chapter 7：Non-3GPP Access', 'doc-5g-core-book/en/part2-free5gc/chapter7'),
        ]),
        g('Part III - free5GC Deployment and Common Issues', [
          p('Chapter 8：free5GC Deployment and Configuration', 'doc-5g-core-book/en/part3-deploy/chapter8'),
          p('Chapter 9：Multi-Node / Multi-UPF Deployment', 'doc-5g-core-book/en/part3-deploy/chapter9'),
        ]),
        g('Part IV - free-ran-ue Simulator', [
          p(
            'Chapter 10：Why Do We Need a RAN/UE Simulator?',
            'doc-5g-core-book/en/part4-free-ran-ue/chapter10',
          ),
          p(
            'Chapter 11：Architecture Design of free-ran-ue',
            'doc-5g-core-book/en/part4-free-ran-ue/chapter11',
          ),
          p(
            'Chapter 12：How the Simulator Integrates with free5GC',
            'doc-5g-core-book/en/part4-free-ran-ue/chapter12',
          ),
        ]),
      ]),
      g('中文', [
        p('首頁 & 前言', 'doc-5g-core-book/zh/index'),
        p('作者介紹', 'doc-5g-core-book/zh/author'),
        g('Part I - 5G 核心網路的基礎與演進背景', [
          p('第 1 章：從 4G 到 5G — 核心網架構的演變', 'doc-5g-core-book/zh/part1-history/chapter1'),
          p('第 2 章：5G 核心網 3GPP 角度總覽', 'doc-5g-core-book/zh/part1-history/chapter2'),
        ]),
        g('Part II - free5GC 全架構深度解析', [
          p('第 3 章：free5GC 整體架構與模組介紹', 'doc-5g-core-book/zh/part2-free5gc/chapter3'),
          p('第 4 章：AMF 詳解', 'doc-5g-core-book/zh/part2-free5gc/chapter4'),
          p('第 5 章：SMF、UPF 與使用者面流程', 'doc-5g-core-book/zh/part2-free5gc/chapter5'),
          p('第 6 章：其他網路元件', 'doc-5g-core-book/zh/part2-free5gc/chapter6'),
          p('第 7 章：非 3GPP 接入', 'doc-5g-core-book/zh/part2-free5gc/chapter7'),
        ]),
        g('Part III - free5GC 實戰部署與常見問題', [
          p('第 8 章：free5GC 部署實戰', 'doc-5g-core-book/zh/part3-deploy/chapter8'),
          p('第 9 章：多節點 / 多 UPF 部署', 'doc-5g-core-book/zh/part3-deploy/chapter9'),
        ]),
        g('Part IV - free-ran-ue 模擬器', [
          p('第 10 章：為什麼需要 RAN/UE 模擬器？', 'doc-5g-core-book/zh/part4-free-ran-ue/chapter10'),
          p('第 11 章：free-ran-ue 的架構設計', 'doc-5g-core-book/zh/part4-free-ran-ue/chapter11'),
          p('第 12 章：模擬器如何與 free5GC 整合', 'doc-5g-core-book/zh/part4-free-ran-ue/chapter12'),
        ]),
      ]),
    ],
  },
  {
    id: 'contributors',
    title: 'Contributors',
    file: 'doc-contributors/index',
    blurb: 'The people building free-ran-ue. Pull requests are welcome.',
    children: [p('Contributors', 'doc-contributors/index')],
  },
]

/** `index` -> `/`, `a/index` -> `/a/`, `a/b` -> `/a/b/` (same URLs as the former MkDocs site). */
export function fileToRoute(file: string): string {
  const noExt = file
  if (noExt === 'index') return '/'
  if (noExt.endsWith('/index')) return `/${noExt.slice(0, -'index'.length)}`
  return `/${noExt}/`
}

export interface FlatPage {
  title: string
  file: string
  route: string
  section: NavSection
  /** Group titles from the section root down to the page. */
  trail: string[]
}

function flatten(items: NavItem[], section: NavSection, trail: string[], out: FlatPage[]) {
  for (const item of items) {
    if (item.kind === 'page') {
      out.push({ title: item.title, file: item.file, route: fileToRoute(item.file), section, trail })
    } else {
      flatten(item.children, section, [...trail, item.title], out)
    }
  }
}

export const flatPages: FlatPage[] = (() => {
  const out: FlatPage[] = []
  for (const s of sections) flatten(s.children, s, [], out)
  return out
})()

export function allNavFiles(): string[] {
  return [HOME_FILE, ...flatPages.map((f) => f.file)]
}

export function findPage(route: string): FlatPage | undefined {
  return flatPages.find((f) => f.route === route)
}

/** Previous / next page inside the same section (and the same book language). */
export function neighbours(route: string): { prev?: FlatPage; next?: FlatPage } {
  const page = findPage(route)
  if (!page) return {}
  const isBook = page.section.id === '5g-core-book'
  const scope = flatPages.filter(
    (f) => f.section === page.section && (!isBook || f.trail[0] === page.trail[0]),
  )
  const idx = scope.findIndex((f) => f.route === route)
  return { prev: scope[idx - 1], next: scope[idx + 1] }
}

/** For 5G Core Book pages: the matching page in the other language. */
export function alternateLanguage(route: string): { lang: 'en' | 'zh'; route: string } | undefined {
  const m = route.match(/^\/doc-5g-core-book\/(en|zh)\//)
  if (!m) return undefined
  const other = m[1] === 'en' ? 'zh' : 'en'
  const target = route.replace(`/doc-5g-core-book/${m[1]}/`, `/doc-5g-core-book/${other}/`)
  return findPage(target) ? { lang: other, route: target } : undefined
}
