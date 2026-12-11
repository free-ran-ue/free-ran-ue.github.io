import type { Dict } from './en'

/** 繁體中文字典。Keys must match `en.ts` exactly (enforced by the `Dict` type). */
export const zh: Dict = {
  lang: {
    short: '中',
    switchTo: '切換為中文',
  },

  header: {
    home: 'free-ran-ue 首頁',
    mainNav: '主選單',
    toggleNav: '開關選單',
    searchDocs: '搜尋文件…',
    search: '搜尋',
    toLight: '切換為淺色模式',
    toDark: '切換為深色模式',
    github: 'GitHub 原始碼',
  },

  footer: {
    tagline: 'RAN/UE 模擬工具',
    documentation: '文件',
    project: '專案',
    sourceCode: '原始碼',
    issues: '問題回報',
    copyright: 'Copyright © 2025 Alonza0314. All rights reserved.',
  },

  sections: {
    'user-guide': {
      title: '使用指南',
      blurb: '安裝、設定與執行 gNB / UE，涵蓋 NR-DC、handover、namespace、Docker 與 Helm。',
    },
    'design-document': {
      title: '設計文件',
      blurb: '實作細節：userspace GTP-U、gNB、UE、NR-DC 與 Xn / N2 handover。',
    },
    '5g-core-book': {
      title: '5G Core Book',
      blurb: '5G Core Easy Learning：free5GC 與 free-ran-ue，中英雙語電子書。',
    },
    contributors: {
      title: '貢獻者',
      blurb: '一起打造 free-ran-ue 的夥伴們，歡迎發送 Pull Request。',
    },
  },

  nav: {
    Overview: '總覽',
    'Basic Usage': '基本使用',
    'Quick Start': '快速開始',
    'Advanced Feature': '進階功能',
    'Detail Documents': '詳細文件',
    Contributors: '貢獻者',
    'Logger Level': 'Log 等級',
    'free-ran-ue with Namespace': 'free-ran-ue（Namespace）',
    'Static NR-DC with Namespace': 'Static NR-DC（Namespace）',
    'Dynamic NR-DC with Namespace': 'Dynamic NR-DC（Namespace）',
    'Xn Handover with Namespace': 'Xn Handover（Namespace）',
    'N2 Handover with Namespace': 'N2 Handover（Namespace）',
    'Docker Deployment': 'Docker 部署',
    'Docker ULCL Deployment': 'Docker ULCL 部署',
    'Helm Deployment': 'Helm 部署',
    'Multiple UEs': '多個 UE',
  },

  home: {
    docTitle: 'free-ran-ue — RAN/UE 模擬工具',
    eyebrow: '開源 5G RAN/UE 模擬器',
    lead: '專為 **free5GC** 打造的次世代 RAN/UE 模擬器，支援 **NR-DC**、**Xn / N2 handover** 以及 **userspace GTP-U** 資料平面。',
    getStarted: '開始使用',
    capabilitiesLabel: '功能',
    capabilities: [
      'UE 註冊',
      'PDU Session',
      'NR-DC',
      'Xn Handover',
      'N2 Handover',
      'Userspace GTP-U',
      '多個 UE',
      'Namespace',
      'Docker',
      'Helm',
    ],
    topologyLabel: 'UE、gNB 與 5G 核心網路拓樸（NR-DC）',
    stats: {
      controlPlane: '控制平面',
      dataPlane: '資料平面',
      dataPlaneValue: 'GTP-U（使用者空間）',
      mobility: '移動性',
    },

    overviewKicker: '// 01 · 概覽',
    overview: {
      introTitle: '簡介',
      intro: [
        '**free-ran-ue** 是由 [Alonza0314](https://github.com/Alonza0314) 開發的次世代開源 5G RAN/UE 專案。',
        '本專案的主要目標，是打造一套次世代 RAN/UE 模擬器，用來測試 [free5GC](https://free5gc.org/) 的 [NR-DC（New Radio Dual Connectivity）](https://free5gc.org/blog/20250219/20250219/) 功能。',
        'free-ran-ue 的一大技術創新是實作了 [userspace GTP-U](/doc-design-document/01-userspace-gtp-u/)，取代傳統 kernel space 的 GTP5G。這種做法讓 GTP 封包的處理更有彈性、更容易掌控，也更方便管理與客製化資料平面流量。',
      ],
      featuresTitle: '支援功能',
      features: {
        registration: { title: 'UE 註冊與 PDU Session', desc: '控制平面與資料平面皆完整支援。' },
        nrdc: { title: 'NR-DC', desc: '同時透過兩個 gNB 建立資料平面連線。' },
        xn: { title: 'Xn Handover', desc: '透過 Xn 介面在 gNB 之間切換 UE。' },
        n2: { title: 'N2 Handover', desc: '經由 AMF 切換 UE，不需要 Xn。' },
        multiUe: { title: '多個 UE', desc: '一個指令即可啟動多個 UE。' },
        frush: { title: '快速開始：frush', desc: '在同一台主機上啟動核心網路與 gNB/UE。' },
      },
      more: '想進一步了解 **free-ran-ue** 的使用方式，請參考[使用指南](/doc-user-guide/)。',
    },

    quickstartKicker: '// 02 · 快速開始',
    quickstartTitle: '幾個指令，從 clone 到 UE 連線。',
    quickstartText:
      '編譯出單一執行檔，將 gNB 與 UE 指向你的 free5GC 核心網路，就能看到 PDU Session 建立起來。只有一台主機？[frush](/doc-user-guide/13-frush/) 可以一次啟動核心網路與 gNB/UE，[namespace](/doc-user-guide/03-namespace-free-ran-ue/) 系列指南則讓所有元件都能在同一台機器上執行。',
    quickstartButton: '閱讀安裝指南',
    quickstartLabel: '快速開始指令',
    terminal: {
      build: '# 下載並編譯',
      start: '# 啟動 gNB、UE 與 console',
    },

    exploreKicker: '// 03 · 探索',
    exploreTitle: '架設 5G 實驗環境所需的一切。',
    pages: (n: number) => `${n} 頁`,
    open: '開啟',

    ctaTitle: '準備好啟動你的第一個 gNB 了嗎？',
    ctaText: '跟著使用指南開始，或到 GitHub 參與貢獻，歡迎發送 Pull Request。',
    ctaGuide: '開啟使用指南',
  },

  doc: {
    breadcrumb: '導覽路徑',
    bookLanguage: '書籍語言',
    edit: '在 GitHub 上編輯此頁',
    pagination: '換頁',
    previous: '上一頁',
    next: '下一頁',
    onThisPage: '本頁內容',
    backToTop: '回到頂端',
    permalink: '永久連結',
    copy: '複製',
    copied: '已複製',
    enlarge: '點擊放大',
    enlargeShort: '放大',
    close: '關閉',
    sectionLabel: '// 區段',
    sections: '區段',
    navigation: (section: string) => `${section}導覽`,
  },

  search: {
    dialog: '搜尋文件',
    placeholder: '搜尋使用指南、設計文件與 5G Core Book…',
    indexing: '正在建立文件索引…',
    noResults: (q: string) => `找不到「${q}」的相關結果`,
    hint: (n: number) => `輸入關鍵字搜尋 ${n} 個頁面。使用 ↑ ↓ 移動，Enter 開啟。`,
    home: '首頁',
  },

  notFound: {
    docTitle: '找不到頁面 - free-ran-ue',
    kicker: '// SIGNAL LOST',
    title: '這個頁面收不到訊號。',
    text: '你要找的頁面不存在，或已經搬移。',
    back: '回到首頁',
  },
}
