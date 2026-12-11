/**
 * Post-build step (see `pnpm build`):
 *  1. renders every route with the SSR bundle into `dist/<route>/index.html`
 *     (same URLs as the former MkDocs site, real HTML for search engines, no 404s on GitHub Pages)
 *  2. strict content check: every page is in the navigation, every internal link points to an
 *     existing page and heading — the build fails otherwise
 *     and every Chinese translation in `src/pages-zh/` matches its English page (see `checkZh`)
 *  3. writes `404.html` (SPA fallback), `sitemap.xml` and `.nojekyll`
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SITE_URL = 'https://free-ran-ue.github.io'
const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const ssr = (await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)) as {
  render: (url: string) => { html: string; title: string; description: string }
  routes: string[]
  pageIds: string[]
  zhPageIds: string[]
  navIds: string[]
  renderPage: (id: string, lang: 'en' | 'zh') => string
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const stripTags = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()

function describe(html: string, fallback: string): string {
  const article = html.slice(Math.max(0, html.indexOf('<article')))
  for (const m of article.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const text = stripTags(m[1])
    if (text.length > 40) return text.length > 160 ? `${text.slice(0, 157)}…` : text
  }
  return fallback
}

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const problems: string[] = []

// -- navigation coverage
const nav = new Set(ssr.navIds)
for (const id of ssr.pageIds)
  if (!nav.has(id)) problems.push(`src/pages/${id}.tsx is not listed in src/content/nav.ts`)
for (const id of nav)
  if (!ssr.pageIds.includes(id))
    problems.push(`src/content/nav.ts lists "${id}" but src/pages/${id}.tsx does not exist`)

// -- Chinese translations: same page set, and nothing but prose may differ from the English page
for (const id of ssr.zhPageIds) {
  if (!ssr.pageIds.includes(id)) {
    problems.push(`src/pages-zh/${id}.tsx has no English page src/pages/${id}.tsx`)
    continue
  }
  problems.push(...checkZh(id, ssr.renderPage(id, 'en'), ssr.renderPage(id, 'zh')))
}

// -- render
const rendered = new Map<string, string>()
for (const route of ssr.routes) {
  const { html, title, description } = ssr.render(route)
  rendered.set(route, html)
  const desc = describe(html, description)
  const page = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${escapeAttr(desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${escapeAttr(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${escapeAttr(desc)}`)
    .replace('</head>', `  <link rel="canonical" href="${SITE_URL}${route}" />\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
  const out = path.join(dist, route, 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, page)
}

// -- links & anchors
const ids = new Map<string, Set<string>>()
for (const [route, html] of rendered)
  ids.set(route, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])))
for (const [route, html] of rendered) {
  const article = html.slice(html.indexOf('<main'))
  for (const m of article.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&')
    if (/^[a-z]+:|^\/\//i.test(href)) continue
    const [p, hash] = href.split('#')
    const target = p === '' ? route : p
    if (!ids.has(target)) {
      if (!fs.existsSync(path.join(dist, target))) problems.push(`${route}: broken link ${href}`)
      continue
    }
    if (hash && !ids.get(target)!.has(decodeURIComponent(hash)))
      problems.push(`${route}: missing anchor ${href}`)
  }
}

/**
 * A translation may only change prose. Everything a reader copies, follows or looks at must be
 * identical to the English page: heading ids (anchors), links, images, code blocks, inline code,
 * and the amount of list items, table cells and callouts.
 */
function checkZh(id: string, en: string, zh: string): string[] {
  const out: string[] = []
  const decode = (s: string) => stripTags(s)
  const all = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => decode(m[1]))
  const sorted = (a: string[]) => [...a].sort()
  const where = `src/pages-zh/${id}.tsx`

  const compare = (what: string, a: string[], b: string[], ordered: boolean) => {
    const [x, y] = ordered ? [a, b] : [sorted(a), sorted(b)]
    if (x.length !== y.length) {
      out.push(`${where}: ${what} count ${y.length}, English page has ${x.length}`)
      return
    }
    const i = x.findIndex((v, k) => v !== y[k])
    if (i >= 0) out.push(`${where}: ${what} differs from English page: "${y[i]}" vs "${x[i]}"`)
  }

  compare('heading id', all(en, /<h[1-6][^>]*\sid="([^"]+)"/g), all(zh, /<h[1-6][^>]*\sid="([^"]+)"/g), true)
  compare('link', all(en, /<a [^>]*href="([^"]+)"/g), all(zh, /<a [^>]*href="([^"]+)"/g), false)
  compare('image', all(en, /<img [^>]*src="([^"]+)"/g), all(zh, /<img [^>]*src="([^"]+)"/g), true)
  compare(
    'code block',
    all(en, /<pre[^>]*>([\s\S]*?)<\/pre>/g),
    all(zh, /<pre[^>]*>([\s\S]*?)<\/pre>/g),
    true,
  )
  const inline = (html: string) =>
    all(html.replace(/<pre[\s\S]*?<\/pre>/g, ''), /<code[^>]*>([\s\S]*?)<\/code>/g)
  compare('inline code', inline(en), inline(zh), false)
  for (const tag of ['li', 'tr', 'td', 'th', 'table', 'aside', 'img'] as const) {
    const n = (html: string) => (html.match(new RegExp(`<${tag}[\\s>]`, 'g')) ?? []).length
    if (n(en) !== n(zh)) out.push(`${where}: ${n(zh)} <${tag}> elements, English page has ${n(en)}`)
  }
  return out
}

if (problems.length) {
  console.error(`\n✖ Content check failed:\n  - ${problems.join('\n  - ')}\n`)
  process.exit(1)
}

fs.writeFileSync(
  path.join(dist, '404.html'),
  template.replace('<title>', '<meta name="robots" content="noindex" />\n    <title>'),
)
fs.writeFileSync(path.join(dist, '.nojekyll'), '')
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ssr.routes
    .map((r) => `  <url><loc>${SITE_URL}${r}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`)
fs.rmSync(ssrDir, { recursive: true, force: true })

console.log(
  `✓ prerendered ${ssr.routes.length} routes · navigation, links and anchors OK · ${ssr.zhPageIds.length} Chinese pages match their English page`,
)
