# AGENTS.md

Rules for AI coding agents working on this repo: the free-ran-ue documentation site,
https://free-ran-ue.github.io. Setup and full details for humans are in `README.md`.

Stack: pnpm, React 19, Vite, TypeScript. No Markdown/MkDocs: pages are written directly as TSX.

## Before you finish

- `pnpm format` then `pnpm build`. Both must pass. `pnpm build` type-checks, prerenders every
  route and runs the strict content checks in `scripts/prerender.ts`; never weaken or skip them
  to make a build pass. Fix the content instead.
- Commit messages follow Conventional Commits (`feat:`, `fix:`, `docs:`, `style:`, `chore:` …);
  CI rejects anything else. Commit or push only when asked.
- Don't commit `dist/`, `dist-ssr/` or `node_modules/`.

## Content pages

- One page = `src/pages/<section>/<name>.tsx` exporting `title` and a default component.
  Build it from the blocks in `src/components/doc.tsx` (`A`, `H2`–`H4`, `Callout`, `CodeBlock`,
  `Mermaid`, `Img`, `Table`); copy an existing page as the pattern.
- Every page must be listed in `src/content/nav.ts`. URLs are `/<section>/<name>/`, identical to
  the former MkDocs site — never rename or move a page's URL.
- Headings carry an explicit `id`; other pages link to them with `#id`. Don't change an
  existing id.
- Internal links are root-relative with a trailing slash (`/doc-user-guide/02-free-ran-ue/`).
- Images go in `src/assets/images/` and are imported, never referenced by string path.
- When editing content, keep the original wording unless asked to rewrite it. Typos in the
  English source can be fixed only when asked.

## Languages (EN / 中文)

- Interface text (header, sidebar labels, home page, search, 404 …) is never hard-coded in a
  component: add it to `src/i18n/en.ts` and `src/i18n/zh.ts` (same keys — the `Dict` type
  enforces it) and read it with `useI18n()`. Strings with links or bold use the `<Rich>` syntax:
  `**bold**`, `` `code` ``, `[label](/route/)`.
- Page translations live in `src/pages-zh/<same path>.tsx` and are shown at the same URL.
  **When you change an English page, make the same change to its Chinese file.**
- The build fails unless each Chinese page keeps, from its English page: every heading id,
  link href, image, code block (byte for byte), inline `<code>`, Mermaid chart, and the
  number of list items, table rows/cells and callouts. Translate prose only; never merge,
  split, add or drop list items, rows or callouts.
- The 5G Core Book (`src/pages/doc-5g-core-book/`) is bilingual on its own (`en/` and `zh/`):
  don't add it to `src/pages-zh/`, don't translate it through the dictionaries, and keep the
  two language versions in step yourself.

### Chinese style

Traditional Chinese as used in Taiwan, full-width punctuation（，。：「」）.
Keep in English: product names (free5GC, free-ran-ue, frush, Docker, Helm), 3GPP terms and NF
names (gNB, UE, AMF, SMF, UPF, NGAP, NAS, GTP-U, PDU Session, NR-DC, TAC, PLMN …), message
names (Path Switch Request, Handover Required …), feature names (Static NR-DC, Dynamic NR-DC,
Xn Handover, N2 Handover), namespace, console, log, config keys, commands and on-screen labels.

| English                        | 中文                |
| ------------------------------ | ------------------- |
| User Guide / Design Document   | 使用指南 / 設計文件 |
| Contributors                   | 貢獻者              |
| configuration file             | 設定檔              |
| deployment                     | 部署                |
| build / compile                | 編譯                |
| core network                   | 核心網路            |
| control plane / data plane     | 控制平面 / 資料平面 |
| prerequisites                  | 事前準備            |
| subscriber                     | 用戶                |
| username / password            | 帳號 / 密碼         |
| source / target gNB            | 來源 gNB / 目標 gNB |
| Multiple UEs                   | 多個 UE             |
| X with Namespace (page titles) | X（Namespace）      |

## Design

Dark-first, "tech" look (neon cyan/indigo accents, network-topology hero) defined by the design
tokens in `src/styles/tokens.css`. Keep it: reuse the existing tokens and components rather
than introducing new colours, fonts or one-off styles. Check pages in both dark and light
themes and at phone width (390px): nothing may overflow horizontally.
