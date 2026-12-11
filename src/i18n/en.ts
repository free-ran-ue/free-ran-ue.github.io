/**
 * English dictionary — the reference for every other language (see `zh.ts`).
 *
 * Rich strings (marked "rich") support a tiny inline syntax rendered by <Rich>:
 *   **bold**, `code`, [label](/internal/route/) and [label](https://external)
 */
export const en = {
  lang: {
    short: 'EN',
    switchTo: 'Switch to English',
  },

  header: {
    home: 'free-ran-ue home',
    mainNav: 'Main',
    toggleNav: 'Toggle navigation',
    searchDocs: 'Search docs…',
    search: 'Search',
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
    github: 'GitHub repository',
  },

  footer: {
    tagline: 'RAN/UE Simulation Tool',
    documentation: 'Documentation',
    project: 'Project',
    sourceCode: 'Source code',
    issues: 'Issues',
    copyright: 'Copyright © 2025 Alonza0314. All rights reserved.',
  },

  /** Top-level documentation sections, keyed by `NavSection.id`. */
  sections: {
    'user-guide': {
      title: 'User Guide',
      blurb: 'Install, configure and run gNB / UE, NR-DC, handover, namespaces, Docker and Helm.',
    },
    'design-document': {
      title: 'Design Document',
      blurb: 'Implementation details: userspace GTP-U, gNB, UE, NR-DC and Xn / N2 handover.',
    },
    '5g-core-book': {
      title: '5G Core Book',
      blurb: '5G Core Easy Learning: free5GC and free-ran-ue — a bilingual book (English / 中文).',
    },
    contributors: {
      title: 'Contributors',
      blurb: 'The people building free-ran-ue. Pull requests are welcome.',
    },
  } as Record<string, { title: string; blurb: string }>,

  /**
   * Sidebar group / page labels, keyed by the English label in `nav.ts`.
   * Not applied to the 5G Core Book, which is bilingual on its own.
   * Missing keys fall back to the English label.
   */
  nav: {} as Record<string, string>,

  home: {
    docTitle: 'free-ran-ue — RAN/UE Simulation Tool',
    eyebrow: 'Open-source 5G RAN/UE Simulator',
    /** rich */
    lead: 'A next-generation RAN/UE simulator for **free5GC** — with **NR-DC**, **Xn / N2 handover** and a **userspace GTP-U** data plane.',
    getStarted: 'Get Started',
    capabilitiesLabel: 'Capabilities',
    capabilities: [
      'UE Registration',
      'PDU Session',
      'NR-DC',
      'Xn Handover',
      'N2 Handover',
      'Userspace GTP-U',
      'Multiple UEs',
      'Namespace',
      'Docker',
      'Helm',
    ],
    topologyLabel: 'UE, gNB and 5G core network topology with NR-DC',
    stats: {
      controlPlane: 'Control plane',
      dataPlane: 'Data plane',
      dataPlaneValue: 'GTP-U (userspace)',
      mobility: 'Mobility',
    },

    overviewKicker: '// 01 · overview',
    overview: {
      introTitle: 'Introduction',
      /** rich */
      intro: [
        '**free-ran-ue** is a next-generation open-source 5G RAN/UE project developed by [Alonza0314](https://github.com/Alonza0314).',
        'The primary goal of this project is to create a next-generation RAN/UE simulator for testing the [NR-DC (New Radio Dual Connectivity)](https://free5gc.org/blog/20250219/20250219/) feature in [free5GC](https://free5gc.org/).',
        'A key technical innovation of free-ran-ue is the implementation of [userspace GTP-U](/doc-design-document/01-userspace-gtp-u/), replacing the traditional kernel-space GTP5G. This approach provides greater flexibility and control over GTP packet manipulation, making it easier to manage and customize data plane traffic.',
      ],
      featuresTitle: 'Support Features',
      features: {
        registration: {
          title: 'UE Registration & PDU Session',
          desc: 'Full support in both control and data planes.',
        },
        nrdc: { title: 'NR-DC', desc: 'Data plane connections across two gNBs at once.' },
        xn: { title: 'Xn Handover', desc: 'Move a UE between gNBs over the Xn interface.' },
        n2: { title: 'N2 Handover', desc: 'Hand over a UE through the AMF, no Xn needed.' },
        multiUe: { title: 'Multiple UEs', desc: 'Launch many UEs with a single command.' },
        frush: { title: 'Quick Start: frush', desc: 'Core network and gNB/UE on one host.' },
      },
      /** rich */
      more: 'For more information on how to use **free-ran-ue**, please refer to the [User Guide](/doc-user-guide/).',
    },

    quickstartKicker: '// 02 · quick start',
    quickstartTitle: 'From clone to connected UE in a few commands.',
    /** rich */
    quickstartText:
      'Build a single binary, point the gNB and UE at your free5GC core, and watch the PDU session come up. Prefer one host? [frush](/doc-user-guide/13-frush/) starts the core network and gNB/UE together, and the [namespace](/doc-user-guide/03-namespace-free-ran-ue/) guides keep everything on a single machine.',
    quickstartButton: 'Read the setup guide',
    quickstartLabel: 'Quick start commands',
    terminal: {
      build: '# Clone and build',
      start: '# Start gNB, UE and the console',
    },

    exploreKicker: '// 03 · explore',
    exploreTitle: 'Everything you need to run a 5G lab.',
    pages: (n: number) => `${n} ${n === 1 ? 'page' : 'pages'}`,
    open: 'Open',

    ctaTitle: 'Ready to bring up your first gNB?',
    ctaText: 'Follow the User Guide, or contribute on GitHub — pull requests are welcome.',
    ctaGuide: 'Open User Guide',
  },

  doc: {
    breadcrumb: 'Breadcrumb',
    bookLanguage: 'Book language',
    edit: 'Edit this page on GitHub',
    pagination: 'Pagination',
    previous: 'Previous',
    next: 'Next',
    onThisPage: 'On this page',
    backToTop: 'Back to top',
    permalink: 'Permalink',
    copy: 'Copy',
    copied: 'Copied',
    enlarge: 'Click to enlarge',
    enlargeShort: 'Enlarge',
    close: 'Close',
    sectionLabel: '// section',
    sections: 'Sections',
    navigation: (section: string) => `${section} navigation`,
  },

  search: {
    dialog: 'Search documentation',
    placeholder: 'Search guides, design docs and the 5G Core Book…',
    indexing: 'Indexing documentation…',
    noResults: (q: string) => `No results for “${q}”`,
    hint: (n: number) => `Type to search ${n} pages. Use ↑ ↓ to move, Enter to open.`,
    home: 'Home',
  },

  notFound: {
    docTitle: 'Page not found - free-ran-ue',
    kicker: '// SIGNAL LOST',
    title: 'This page has no coverage.',
    text: 'The page you are looking for does not exist or has moved.',
    back: 'Back to home',
  },
}

export type Dict = typeof en
