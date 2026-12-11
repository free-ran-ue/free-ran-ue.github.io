/**
 * Post-build step (see `pnpm build`):
 *  1. renders every route with the SSR bundle into `dist/<route>/index.html`
 *     (same URLs as the former MkDocs site, real HTML for search engines, no 404s on GitHub Pages)
 *  2. strict content check: every page is in the navigation, every internal link points to an
 *     existing page and heading — the build fails otherwise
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
  navIds: string[]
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

console.log(`✓ prerendered ${ssr.routes.length} routes · navigation, links and anchors OK`)
