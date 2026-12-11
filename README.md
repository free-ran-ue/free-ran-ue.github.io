# free-ran-ue.github.io

Source of the [free-ran-ue](https://free-ran-ue.github.io) documentation website, built with
**pnpm + React + Vite + TypeScript**.

## Development

Requirements: Node.js >= 22.18 and pnpm (`corepack enable` picks the version pinned in `package.json`).

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check, build, prerender every page into dist/
pnpm preview    # serve dist/ locally
pnpm format     # prettier
```

## Project layout

```text
src/
├── pages/            # documentation content — one .tsx file per page (same URLs as before)
├── content/nav.ts    # sidebar / top navigation; every page must be listed here
├── components/
│   ├── doc.tsx       # building blocks for pages: A, H2/H3, Callout, CodeBlock, Mermaid, Img, Table
│   └── ...           # header, sidebar, TOC, search, hero topology
├── routes/           # Home, DocPage, NotFound
├── assets/images/    # images used by pages
└── styles/           # design tokens and styles (dark / light themes)
scripts/prerender.ts  # renders every route to static HTML + strict content checks
```

## Writing a page

1. Create `src/pages/<section>/<name>.tsx`:

    ```tsx
    import { A, Callout, CodeBlock, H2 } from '@/components/doc'
    import diagram from '@/assets/images/my-diagram.png'

    export const title = 'My Page'

    export default function Page() {
      return (
        <>
          <h1 id="my-page">My Page</h1>
          <Callout type="Note">
            <p>Something worth noting.</p>
          </Callout>
          <H2 id="usage">Usage</H2>
          <CodeBlock lang="bash" code={`./build/free-ran-ue gnb -c config/gnb.yaml`} />
          <p>
            See <A href="/doc-user-guide/02-free-ran-ue/">free-ran-ue</A>.
          </p>
        </>
      )
    }
    ```

2. Add it to `src/content/nav.ts`. The page is served at `/<section>/<name>/`.

`pnpm build` fails if a page is missing from the navigation or an internal link / `#anchor` is broken.

## Translations (EN / 中文)

The whole site (interface and the User Guide / Design Document / Contributors pages) switches between
English and Traditional Chinese with the language button in the header. The choice is saved in the browser;
first-time visitors get Chinese if their browser prefers `zh-*`.

- `src/i18n/en.ts` is the reference dictionary; `src/i18n/zh.ts` must have the same keys
  (`pnpm build` fails on a missing or extra key).
- Strings marked *rich* accept `**bold**`, `` `code` `` and `[label](/route/)` links.
- Sidebar labels are translated through `nav` in `zh.ts`, keyed by the English label in
  `src/content/nav.ts`; labels without an entry stay in English.
- The 5G Core Book is already bilingual, so it is not translated and the header button is
  hidden on its pages.
- Page content: the Chinese version of `src/pages/<id>.tsx` lives in `src/pages-zh/<id>.tsx`.
  A page without a Chinese file is shown in English. When you change an English page, update its
  Chinese file too: `pnpm build` fails unless both have the same heading ids, links, images,
  code blocks, inline code, and the same number of list items, table cells and callouts — only the
  prose may differ.

## Deployment

Pushing to `main` runs `.github/workflows/gh-deploy.yaml`, which builds the site and publishes `dist/`
to the `gh-pages` branch.
