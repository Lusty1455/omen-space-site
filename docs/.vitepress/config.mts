import { defineConfig, type HeadConfig } from 'vitepress'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import boardsData from './data/boards.json'

interface UpstreamMeta {
  repo: string
  releaseTag: string
  boardsCount: number
  verifiedBoardsCount: number
  upstreamDocsSha: string
}

const upstream = JSON.parse(
  readFileSync(fileURLToPath(new URL('./data/upstream.json', import.meta.url)), 'utf8'),
) as UpstreamMeta

const REPO = 'https://github.com/omenspace/omen-space'
const RELEASE = 'https://github.com/omenspace/omen-space/releases/latest'
const SITE_URL = 'https://omenspace.github.gv.uy'
const DESCRIPTION =
  'Native Linux hardware control center for HP OMEN, Victus & Transcend laptops.'

type LocaleKey = 'en' | 'zh' | 'tr' | 'es' | 'it'

const LOCALES: {
  key: LocaleKey
  hreflang: string
  lang: string
  prefix: string
}[] = [
  { key: 'en', hreflang: 'en', lang: 'en-US', prefix: '' },
  { key: 'zh', hreflang: 'zh-CN', lang: 'zh-CN', prefix: 'zh/' },
  { key: 'tr', hreflang: 'tr', lang: 'tr-TR', prefix: 'tr/' },
  { key: 'es', hreflang: 'es', lang: 'es-ES', prefix: 'es/' },
  { key: 'it', hreflang: 'it', lang: 'it-IT', prefix: 'it/' },
]

const guideSidebarEn = [
  {
    text: 'Getting Started',
    items: [{ text: 'Installation', link: '/guide/install' }],
  },
  {
    text: 'Documentation',
    items: [
      { text: 'Architecture', link: '/guide/architecture' },
      { text: 'Backend Daemon', link: '/guide/backend' },
      { text: 'Kernel Driver', link: '/guide/driver' },
      { text: 'GUI', link: '/guide/gui' },
      { text: 'CLI', link: '/guide/cli' },
      { text: 'Tray', link: '/guide/tray' },
      { text: 'Macro Keys', link: '/guide/macro-keys' },
      { text: 'Contributing', link: '/guide/CONTRIBUTING' },
    ],
  },
]

const guideSidebarZh = [
  {
    text: '入门',
    items: [{ text: '安装', link: '/zh/guide/install' }],
  },
  {
    text: '文档',
    items: [
      { text: '架构总览', link: '/zh/guide/architecture' },
      { text: '后端守护进程', link: '/zh/guide/backend' },
      { text: '内核驱动', link: '/zh/guide/driver' },
      { text: '图形界面', link: '/zh/guide/gui' },
      { text: '命令行', link: '/zh/guide/cli' },
      { text: '系统托盘', link: '/zh/guide/tray' },
      { text: '宏按键', link: '/zh/guide/macro-keys' },
      { text: '参与贡献', link: '/zh/guide/CONTRIBUTING' },
    ],
  },
]

const guideSidebarTr = [
  {
    text: 'Başlangıç',
    items: [{ text: 'Kurulum', link: '/tr/guide/install' }],
  },
  {
    text: 'Belgeler',
    items: [
      { text: 'Mimari', link: '/tr/guide/architecture' },
      { text: 'Arka Uç Servisi', link: '/tr/guide/backend' },
      { text: 'Çekirdek Sürücüsü', link: '/tr/guide/driver' },
      { text: 'Grafik Arayüzü', link: '/tr/guide/gui' },
      { text: 'Komut Satırı', link: '/tr/guide/cli' },
      { text: 'Sistem Tepsisi', link: '/tr/guide/tray' },
      { text: 'Makro Tuşlar', link: '/tr/guide/macro-keys' },
      { text: 'Katkıda Bulunma', link: '/tr/guide/CONTRIBUTING' },
    ],
  },
]

const guideSidebarEs = [
  {
    text: 'Primeros pasos',
    items: [{ text: 'Instalación', link: '/es/guide/install' }],
  },
  {
    text: 'Documentación',
    items: [
      { text: 'Arquitectura', link: '/es/guide/architecture' },
      { text: 'Daemon backend', link: '/es/guide/backend' },
      { text: 'Controlador del kernel', link: '/es/guide/driver' },
      { text: 'Interfaz gráfica', link: '/es/guide/gui' },
      { text: 'Línea de comandos', link: '/es/guide/cli' },
      { text: 'Bandeja del sistema', link: '/es/guide/tray' },
      { text: 'Teclas macro', link: '/es/guide/macro-keys' },
      { text: 'Contribuir', link: '/es/guide/CONTRIBUTING' },
    ],
  },
]

const guideSidebarIt = [
  {
    text: 'Per iniziare',
    items: [{ text: 'Installazione', link: '/it/guide/install' }],
  },
  {
    text: 'Documentazione',
    items: [
      { text: 'Architettura', link: '/it/guide/architecture' },
      { text: 'Daemon backend', link: '/it/guide/backend' },
      { text: 'Driver del kernel', link: '/it/guide/driver' },
      { text: 'Interfaccia grafica', link: '/it/guide/gui' },
      { text: 'Riga di comando', link: '/it/guide/cli' },
      { text: 'Area di notifica', link: '/it/guide/tray' },
      { text: 'Tasti macro', link: '/it/guide/macro-keys' },
      { text: 'Contribuire', link: '/it/guide/CONTRIBUTING' },
    ],
  },
]

interface BoardMeta {
  product_id: string
  model_name: string
  model_year: number
  family: string
}

const boardMap = new Map<string, BoardMeta>()
for (const board of (boardsData.models as BoardMeta[]) ?? []) {
  const id = board.product_id.toLowerCase()
  if (!boardMap.has(id)) boardMap.set(id, board)
}

const boardDescriptions: Record<
  LocaleKey,
  (id: string, board: BoardMeta) => string
> = {
  en: (id, board) =>
    `Feature support, notes and one-line install command for HP board ${id} (${board.model_name}), ${board.family}, ${board.model_year}.`,
  zh: (id, board) =>
    `HP 主板 ${id}（${board.model_name}）的功能支持、备注与一键安装命令，系列：${board.family}，年份：${board.model_year}。`,
  tr: (id, board) =>
    `HP anakart ${id} (${board.model_name}) için özellik desteği, notlar ve tek satırlık kurulum komutu — ${board.family}, ${board.model_year}.`,
  es: (id, board) =>
    `Soporte de funciones, notas y comando de instalación en una línea para la placa HP ${id} (${board.model_name}), ${board.family}, ${board.model_year}.`,
  it: (id, board) =>
    `Supporto funzionalità, note e comando di installazione in una riga per la scheda madre HP ${id} (${board.model_name}), ${board.family}, ${board.model_year}.`,
}

function pageUrl(relativePath: string) {
  let clean = relativePath
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/\.md$/, '')
  if (clean === 'index') {
    clean = ''
  } else if (clean.endsWith('/index')) {
    clean = clean.slice(0, -'index'.length)
  }
  if (clean === '') return `${SITE_URL}/`
  if (clean.endsWith('/')) return `${SITE_URL}/${clean}`
  return `${SITE_URL}/${clean}`
}

const softwareApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'OMEN Space',
  operatingSystem: 'Linux',
  applicationCategory: 'UtilitiesApplication',
  isAccessibleForFree: true,
  codeRepository: REPO,
  url: SITE_URL,
}

export default defineConfig({
  title: 'OMEN Space',
  description: DESCRIPTION,
  appearance: true,
  cleanUrls: true,
  sitemap: {
    hostname: 'https://omenspace.github.gv.uy',
  },
  head: [
    [
      'script',
      {},
      `(function(){try{var mode=localStorage.getItem('omen-theme-mode')||'auto';var h=new Date().getHours();var dark=mode==='dark'||(mode==='auto'&&(h<7||h>=19));document.documentElement.classList.toggle('dark',dark);localStorage.setItem('vitepress-theme-appearance',dark?'dark':'light');}catch(e){}})();`,
    ],
    ['link', { rel: 'icon', type: 'image/png', href: '/images/omenspace.png' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'OMEN Space' }],
    ['meta', { property: 'og:title', content: 'OMEN Space' }],
    ['meta', { property: 'og:description', content: DESCRIPTION }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/images/perf.png` }],
    ['meta', { property: 'og:url', content: SITE_URL }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: 'OMEN Space' }],
    ['meta', { name: 'twitter:description', content: DESCRIPTION }],
    ['meta', { name: 'twitter:image', content: `${SITE_URL}/images/perf.png` }],
    ['meta', { name: 'theme-color', content: '#e11d48' }],
  ],
  transformPageData(pageData) {
    const rel = pageData.relativePath.replace(/\\/g, '/')
    const match = rel.match(/^(?:(zh|tr|es|it)\/)?boards\/([^/]+)\.md$/)
    if (!match) return
    const locale = (match[1] ?? 'en') as LocaleKey
    const id = match[2].toLowerCase()
    const board = boardMap.get(id)
    if (board) {
      pageData.title = board.model_name
      pageData.description = boardDescriptions[locale](id, board)
    }
  },
  transformHead({ pageData }) {
    const rel = pageData.relativePath.replace(/\\/g, '/')
    const currentLocale =
      LOCALES.find((locale) => locale.prefix !== '' && rel.startsWith(locale.prefix)) ??
      LOCALES[0]
    const strippedRel = rel.slice(currentLocale.prefix.length)
    const canonical = pageUrl(rel)
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: canonical }],
    ]
    for (const locale of LOCALES) {
      head.push([
        'link',
        {
          rel: 'alternate',
          hreflang: locale.hreflang,
          href: pageUrl(`${locale.prefix}${strippedRel}`),
        },
      ])
    }
    head.push([
      'link',
      {
        rel: 'alternate',
        hreflang: 'x-default',
        href: pageUrl(strippedRel),
      },
    ])
    if (strippedRel === 'index.md') {
      head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          ...softwareApplicationSchema,
          url: canonical,
          inLanguage: currentLocale.lang,
        }),
      ])
    }
    return head
  },
  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      link: '/',
      title: 'OMEN Space',
      description: DESCRIPTION,
      themeConfig: {
        nav: [
          { text: 'Features', link: '/#features' },
          { text: 'Boards', link: '/#boards' },
          { text: 'Gallery', link: '/#gallery' },
          { text: 'Docs', link: '/guide/install' },
          { text: upstream.releaseTag, link: RELEASE },
        ],
        sidebar: {
          '/guide/': guideSidebarEn,
        },
        outline: { label: 'On this page' },
        docFooter: { prev: 'Previous', next: 'Next' },
        footer: {
          message: 'GPL-3.0 Licensed · Built in Rust with GTK4 & Libadwaita',
          copyright:
            'Copyright © OMEN Space contributors · <a href="https://github.com/omenspace/omen-space" target="_blank" rel="noreferrer">GitHub</a>',
        },
        returnToTopLabel: 'Return to top',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Dark mode',
      },
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      title: 'OMEN Space',
      description:
        '面向 HP OMEN / Victus 的 OMEN Gaming Hub Linux alternative：原生 Rust + GTK4 实现风扇控制、MUX switch、RGB 灯效、降压与电池养护，约 3 MB 守护进程，零 Electron。',
      themeConfig: {
        nav: [
          { text: '功能', link: '/zh/#features' },
          { text: '机型支持', link: '/zh/#boards' },
          { text: '界面预览', link: '/zh/#gallery' },
          { text: '文档', link: '/zh/guide/install' },
          { text: upstream.releaseTag, link: RELEASE },
        ],
        sidebar: {
          '/zh/guide/': guideSidebarZh,
        },
        outline: { label: '本页目录' },
        docFooter: { prev: '上一页', next: '下一页' },
        footer: {
          message: '基于 GPL-3.0 许可证开源发布',
          copyright:
            'Copyright © OMEN Space contributors · <a href="https://github.com/omenspace/omen-space" target="_blank" rel="noreferrer">GitHub</a>',
        },
        returnToTopLabel: '返回顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '深色模式',
      },
    },
    tr: {
      label: 'Türkçe',
      lang: 'tr-TR',
      link: '/tr/',
      title: 'OMEN Space',
      description:
        'HP OMEN, Victus ve Transcend dizüstü bilgisayarlar için yerel Linux donanım kontrol merkezi — Rust + GTK4 ile fan denetimi, MUX anahtarı, RGB aydınlatma, undervolt ve pil koruma.',
      themeConfig: {
        nav: [
          { text: 'Özellikler', link: '/tr/#features' },
          { text: 'Modeller', link: '/tr/#boards' },
          { text: 'Galeri', link: '/tr/#gallery' },
          { text: 'Belgeler', link: '/tr/guide/install' },
          { text: upstream.releaseTag, link: RELEASE },
        ],
        sidebar: {
          '/tr/guide/': guideSidebarTr,
        },
        outline: { label: 'Bu sayfada' },
        docFooter: { prev: 'Önceki', next: 'Sonraki' },
        footer: {
          message: 'GPL-3.0 lisansı altında açık kaynak',
          copyright:
            'Copyright © OMEN Space contributors · <a href="https://github.com/omenspace/omen-space" target="_blank" rel="noreferrer">GitHub</a>',
        },
        returnToTopLabel: 'Başa dön',
        sidebarMenuLabel: 'Menü',
        darkModeSwitchLabel: 'Koyu tema',
      },
    },
    es: {
      label: 'Español',
      lang: 'es-ES',
      link: '/es/',
      title: 'OMEN Space',
      description:
        'Centro de control nativo en Linux para portátiles HP OMEN, Victus y Transcend — control de ventiladores, MUX, iluminación RGB, undervolt y cuidado de batería con Rust + GTK4.',
      themeConfig: {
        nav: [
          { text: 'Funciones', link: '/es/#features' },
          { text: 'Modelos', link: '/es/#boards' },
          { text: 'Galería', link: '/es/#gallery' },
          { text: 'Documentación', link: '/es/guide/install' },
          { text: upstream.releaseTag, link: RELEASE },
        ],
        sidebar: {
          '/es/guide/': guideSidebarEs,
        },
        outline: { label: 'En esta página' },
        docFooter: { prev: 'Anterior', next: 'Siguiente' },
        footer: {
          message: 'Publicado bajo licencia GPL-3.0',
          copyright:
            'Copyright © OMEN Space contributors · <a href="https://github.com/omenspace/omen-space" target="_blank" rel="noreferrer">GitHub</a>',
        },
        returnToTopLabel: 'Volver arriba',
        sidebarMenuLabel: 'Menú',
        darkModeSwitchLabel: 'Tema oscuro',
      },
    },
    it: {
      label: 'Italiano',
      lang: 'it-IT',
      link: '/it/',
      title: 'OMEN Space',
      description:
        'Centro di controllo nativo per Linux per portatili HP OMEN, Victus e Transcend — controllo ventole, switch MUX, illuminazione RGB, undervolt e cura della batteria con Rust + GTK4.',
      themeConfig: {
        nav: [
          { text: 'Funzionalità', link: '/it/#features' },
          { text: 'Modelli', link: '/it/#boards' },
          { text: 'Galleria', link: '/it/#gallery' },
          { text: 'Documentazione', link: '/it/guide/install' },
          { text: upstream.releaseTag, link: RELEASE },
        ],
        sidebar: {
          '/it/guide/': guideSidebarIt,
        },
        outline: { label: 'In questa pagina' },
        docFooter: { prev: 'Precedente', next: 'Successivo' },
        footer: {
          message: 'Rilasciato con licenza GPL-3.0',
          copyright:
            'Copyright © OMEN Space contributors · <a href="https://github.com/omenspace/omen-space" target="_blank" rel="noreferrer">GitHub</a>',
        },
        returnToTopLabel: 'Torna in cima',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Tema scuro',
      },
    },
  },
  themeConfig: {
    logo: '/images/omenspace-64.webp',
    siteTitle: 'OMEN Space',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: 'Search docs',
            buttonAriaLabel: 'Search docs',
          },
          modal: {
            noResultsText: 'No results found for',
            resetButtonTitle: 'Reset search',
            footer: {
              selectText: 'to select',
              navigateText: 'to navigate',
              closeText: 'to close',
            },
          },
        },
      },
    },
    socialLinks: [{ icon: 'github', link: REPO }],
    nav: [
      { text: 'Features', link: '/#features' },
      { text: 'Boards', link: '/#boards' },
      { text: 'Gallery', link: '/#gallery' },
      { text: 'Docs', link: '/guide/install' },
      { text: upstream.releaseTag, link: RELEASE },
    ],
    sidebar: {
      '/guide/': guideSidebarEn,
    },
    footer: {
      message: 'GPL-3.0 Licensed · Built in Rust with GTK4 & Libadwaita',
      copyright:
        'Copyright © OMEN Space contributors · <a href="https://github.com/omenspace/omen-space" target="_blank" rel="noreferrer">GitHub</a>',
    },
    outline: { label: 'On this page' },
    docFooter: { prev: 'Previous', next: 'Next' },
    returnToTopLabel: 'Return to top',
    sidebarMenuLabel: 'Menu',
    darkModeSwitchLabel: 'Dark mode',
  },
})
