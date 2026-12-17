#!/usr/bin/env node
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'docs', '.vitepress', 'dist')
const PORT = 4173
const PREVIEW_URL = `http://127.0.0.1:${PORT}`
const LOCALES = ['zh', 'tr', 'es', 'it']
const HREFLANGS = ['en', 'zh-CN', 'tr', 'es', 'it', 'x-default']
const HOMEPAGES = ['index.html', 'zh/index.html', 'tr/index.html', 'es/index.html', 'it/index.html']

function walk(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else out.push(full)
  }
  return out
}

function relFromDist(file) {
  return path.relative(DIST, file).split(path.sep).join('/')
}

function fileToUrlPath(rel) {
  if (rel === 'index.html') return '/'
  if (rel === '404.html') return '/404'
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length)
  if (rel.endsWith('.html')) return '/' + rel.slice(0, -'.html'.length)
  return '/' + rel
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
}

function parseAttrs(tag) {
  const attrs = {}
  const body = tag.replace(/^<[a-zA-Z][\w:-]*/, '').replace(/\/?>$/, '')
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let m
  while ((m = re.exec(body)) !== null) {
    const name = m[1].toLowerCase()
    const raw = m[2] ?? m[3] ?? m[4] ?? ''
    if (!(name in attrs)) attrs[name] = decodeEntities(raw)
  }
  return attrs
}

function isExternalOrIgnored(href) {
  return (
    href === '' ||
    href.startsWith('#') ||
    /^https?:\/\//i.test(href) ||
    href.startsWith('//') ||
    /^mailto:/i.test(href) ||
    /^(tel|data|javascript|blob):/i.test(href)
  )
}

function resolveInternalUrl(href, pageUrl) {
  try {
    const url = new URL(href, `https://local.test${pageUrl}`)
    return decodeURIComponent(url.pathname)
  } catch {
    return null
  }
}

function htmlExists(urlPath) {
  const clean = urlPath.replace(/^\/+/, '')
  const candidates = []
  if (urlPath.endsWith('/')) {
    candidates.push(clean + 'index.html')
  } else if (clean.endsWith('.html')) {
    candidates.push(clean)
  } else {
    candidates.push(clean + '.html', clean + '/index.html')
  }
  return candidates.some((candidate) => {
    const full = path.join(DIST, candidate)
    return full.startsWith(DIST + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile()
  })
}

function localFileExists(urlPath) {
  const clean = urlPath.replace(/^\/+/, '')
  const full = path.join(DIST, clean)
  return full.startsWith(DIST + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile()
}

function findClosingIndex(html, tagName, startAfterOpen) {
  const re = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi')
  re.lastIndex = startAfterOpen
  let depth = 1
  let m
  while ((m = re.exec(html)) !== null) {
    if (m[0].startsWith('</')) depth--
    else if (!m[0].endsWith('/>')) depth++
    if (depth === 0) return m.index + m[0].length
  }
  return html.length
}

function stripElementsByClass(html, classNames) {
  let result = html
  for (const className of classNames) {
    let changed = true
    while (changed) {
      changed = false
      const openRe = /<([a-zA-Z][\w:-]*)\b[^>]*\bclass\s*=\s*(["'])(.*?)\2[^>]*>/gi
      let m
      while ((m = openRe.exec(result)) !== null) {
        const classes = m[3].split(/\s+/)
        if (!classes.includes(className)) continue
        const tagName = m[1]
        const end = findClosingIndex(result, tagName, m.index + m[0].length)
        result = result.slice(0, m.index) + result.slice(end)
        changed = true
        break
      }
    }
  }
  return result
}

function stripScriptsAndComments(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
}

function extractAnchors(html) {
  const anchors = []
  const re = /<a\b[^>]*>/gi
  let m
  while ((m = re.exec(html)) !== null) {
    const attrs = parseAttrs(m[0])
    if (typeof attrs.href === 'string') anchors.push(attrs.href)
  }
  return anchors
}

const htmlFiles = walk(DIST).filter((file) => file.endsWith('.html'))
const htmlRecords = htmlFiles.map((file) => {
  const rel = relFromDist(file)
  return {
    file,
    rel,
    pageUrl: fileToUrlPath(rel),
    html: fs.readFileSync(file, 'utf8'),
  }
})

const checks = []
function addCheck(id, name, bugs, detail = '') {
  checks.push({ id, name, bugs, detail })
}

// ---------------------------------------------------------------------------
// Check 1: 5-Locale route parity
// ---------------------------------------------------------------------------
{
  const bugs = []
  const rootRoutes = htmlRecords
    .map((record) => record.rel)
    .filter(
      (rel) =>
        rel === 'index.html' ||
        /^guide\/[^/]+\.html$/.test(rel) ||
        /^boards\/[^/]+\.html$/.test(rel),
    )
    .sort()
  for (const route of rootRoutes) {
    for (const locale of LOCALES) {
      const localized = `${locale}/${route}`
      if (!fs.existsSync(path.join(DIST, localized))) {
        bugs.push(`Missing localized route: ${localized} (expected from ${route})`)
      }
    }
  }
  addCheck(1, '5-Locale Route Parity', bugs, `${rootRoutes.length} root routes checked across ${LOCALES.length} locales`)
}

// ---------------------------------------------------------------------------
// Check 2: Internal links & assets
// ---------------------------------------------------------------------------
{
  const bugs = []
  let hrefCount = 0
  let imgCount = 0
  for (const record of htmlRecords) {
    const markup = stripScriptsAndComments(record.html)
    const hrefRe = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi
    let m
    while ((m = hrefRe.exec(markup)) !== null) {
      const href = decodeEntities(m[1] ?? m[2] ?? m[3] ?? '').trim()
      if (isExternalOrIgnored(href)) continue
      hrefCount++
      const resolved = resolveInternalUrl(href, record.pageUrl)
      if (!resolved || !htmlExists(resolved)) {
        bugs.push(`${record.rel}: broken internal link href="${href}" (resolved: ${resolved ?? 'invalid URL'})`)
      }
    }
    const imgRe = /<img\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi
    while ((m = imgRe.exec(markup)) !== null) {
      const src = decodeEntities(m[1] ?? m[2] ?? m[3] ?? '').trim()
      if (isExternalOrIgnored(src)) continue
      imgCount++
      const resolved = resolveInternalUrl(src, record.pageUrl)
      if (!resolved || !localFileExists(resolved)) {
        bugs.push(`${record.rel}: missing local image src="${src}" (resolved: ${resolved ?? 'invalid URL'})`)
      }
    }
  }
  addCheck(2, 'Internal Links & Assets', bugs, `${htmlRecords.length} HTML files, ${hrefCount} internal hrefs, ${imgCount} local images checked`)
}

// ---------------------------------------------------------------------------
// Check 3: Cross-locale leakage audit
// ---------------------------------------------------------------------------
{
  const bugs = []
  for (const record of htmlRecords) {
    const locale = LOCALES.find((item) => record.rel.startsWith(`${item}/`))
    if (!locale) continue
    const cleaned = stripElementsByClass(stripScriptsAndComments(record.html), [
      'VPNavBarTranslations',
      'VPNavScreenTranslations',
      'translations',
    ])
    const sectionRe = /<(main|aside|header)\b[^>]*>([\s\S]*?)<\/\1>/gi
    let section
    while ((section = sectionRe.exec(cleaned)) !== null) {
      const sectionName = section[1].toLowerCase()
      for (const href of extractAnchors(section[2])) {
        if (isExternalOrIgnored(href)) continue
        const resolved = resolveInternalUrl(href, record.pageUrl)
        if (!resolved) continue
        const localizedGuideOrBoard = /^\/(guide|boards)(\/|$)/.test(resolved)
        const otherLocaleGuideOrBoard = /^\/(zh|tr|es|it)\/(guide|boards)(\/|$)/.test(resolved)
        if (localizedGuideOrBoard || otherLocaleGuideOrBoard) {
          if (!resolved.startsWith(`/${locale}/`)) {
            const reason = localizedGuideOrBoard
              ? 'missing locale prefix'
              : `points to another locale instead of /${locale}/`
            bugs.push(`${record.rel}: <${sectionName}> link href="${href}" resolves to ${resolved} (${reason})`)
          }
        }
      }
    }
  }
  addCheck(3, 'Cross-Locale Leakage Audit', bugs, 'main/aside/header links checked; language switcher excluded')
}

// ---------------------------------------------------------------------------
// Check 4: SEO, canonical, hreflang, JSON-LD, sitemap, robots, headers
// ---------------------------------------------------------------------------
{
  const bugs = []
  for (const required of ['sitemap.xml', 'robots.txt', '_headers', '404.html']) {
    if (!fs.existsSync(path.join(DIST, required))) {
      bugs.push(`Missing required file in dist: ${required}`)
    }
  }

  for (const record of htmlRecords) {
    if (record.rel === '404.html') continue
    const html = record.html

    const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
    if (!titleMatch || !titleMatch[1].trim()) {
      bugs.push(`${record.rel}: missing or empty <title>`)
    }

    let hasDescription = false
    const metaRe = /<meta\b[^>]*>/gi
    let m
    while ((m = metaRe.exec(html)) !== null) {
      const attrs = parseAttrs(m[0])
      if ((attrs.name ?? '').toLowerCase() === 'description' && (attrs.content ?? '').trim() !== '') {
        hasDescription = true
        break
      }
    }
    if (!hasDescription) bugs.push(`${record.rel}: missing or empty <meta name="description">`)

    let canonicalHref = null
    let alternateTags = []
    const linkRe = /<link\b[^>]*>/gi
    while ((m = linkRe.exec(html)) !== null) {
      const attrs = parseAttrs(m[0])
      const relTokens = (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean)
      if (relTokens.includes('canonical') && !canonicalHref) canonicalHref = attrs.href ?? null
      if (relTokens.includes('alternate') && attrs.hreflang) alternateTags.push(attrs.hreflang)
    }
    if (!canonicalHref) {
      bugs.push(`${record.rel}: missing <link rel="canonical">`)
    } else {
      const href = canonicalHref.trim()
      if (!/^https:\/\//i.test(href)) {
        bugs.push(`${record.rel}: canonical is not absolute https URL: ${href}`)
      } else {
        const afterScheme = href.replace(/^https:\/\//i, '')
        if (afterScheme.includes('//')) {
          bugs.push(`${record.rel}: canonical contains "//" after https://: ${href}`)
        }
        if (/\.html(?:$|[?#])/i.test(href)) {
          bugs.push(`${record.rel}: canonical contains .html: ${href}`)
        }
      }
    }

    const expectedSet = new Set(HREFLANGS)
    const actualSet = new Set(alternateTags)
    const missingAlt = HREFLANGS.filter((lang) => !actualSet.has(lang))
    const extraAlt = alternateTags.filter((lang) => !expectedSet.has(lang))
    if (alternateTags.length !== 6 || missingAlt.length > 0 || extraAlt.length > 0) {
      bugs.push(
        `${record.rel}: expected 6 alternate hreflang links (${HREFLANGS.join(', ')}), found ${alternateTags.length}: [${alternateTags.join(', ')}]` +
          (missingAlt.length ? `; missing: ${missingAlt.join(', ')}` : '') +
          (extraAlt.length ? `; unexpected: ${extraAlt.join(', ')}` : ''),
      )
    }
  }

  for (const home of HOMEPAGES) {
    const full = path.join(DIST, home)
    if (!fs.existsSync(full)) {
      bugs.push(`${home}: homepage missing for JSON-LD check`)
      continue
    }
    const html = fs.readFileSync(full, 'utf8')
    const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
    let m
    let found = 0
    while ((m = scriptRe.exec(html)) !== null) {
      const attrs = parseAttrs(`<script ${m[1]}>`)
      if ((attrs.type ?? '').toLowerCase() !== 'application/ld+json') continue
      found++
      try {
        JSON.parse(m[2].trim())
      } catch (error) {
        bugs.push(`${home}: invalid JSON-LD (${error.message})`)
      }
    }
    if (found === 0) bugs.push(`${home}: missing JSON-LD <script type="application/ld+json">`)
  }

  for (const record of htmlRecords) {
    let visible = record.html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '')
      .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
    const leakMatch = visible.match(/\{\{[\s\S]*?\}\}/)
    if (leakMatch) {
      bugs.push(`${record.rel}: unrendered Vue interpolation leaked: ${leakMatch[0].replace(/\s+/g, ' ').slice(0, 120)}`)
    }
  }

  addCheck(4, 'SEO, Canonical, Hreflang, JSON-LD, Sitemap, Robots, Headers', bugs, `${htmlRecords.length} HTML pages audited`)
}

// ---------------------------------------------------------------------------
// Check 5: Live HTTP preview check
// ---------------------------------------------------------------------------
{
  const bugs = []
  const previewRoutes = [
    { path: '/', status: 200, lang: 'en-US' },
    { path: '/zh/', status: 200, lang: 'zh-CN' },
    { path: '/tr/', status: 200, lang: 'tr-TR' },
    { path: '/es/', status: 200, lang: 'es-ES' },
    { path: '/it/', status: 200, lang: 'it-IT' },
    { path: '/guide/', status: 200, lang: 'en-US' },
    { path: '/zh/guide/', status: 200, lang: 'zh-CN' },
    { path: '/tr/guide/tray', status: 200, lang: 'tr-TR' },
    { path: '/es/guide/install', status: 200, lang: 'es-ES' },
    { path: '/it/guide/architecture', status: 200, lang: 'it-IT' },
    { path: '/boards/88f7', status: 200, lang: 'en-US' },
    { path: '/zh/boards/88f7', status: 200, lang: 'zh-CN' },
    { path: '/tr/boards/88f7', status: 200, lang: 'tr-TR' },
    { path: '/es/boards/88f7', status: 200, lang: 'es-ES' },
    { path: '/it/boards/88f7', status: 200, lang: 'it-IT' },
    { path: '/sitemap.xml', status: 200, lang: null },
    { path: '/robots.txt', status: 200, lang: null },
    { path: '/nonexistent-test-404', status: 404, lang: 'en-US' },
  ]

  let child = null
  let previewLogs = ''
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  async function killPreview(proc) {
    if (!proc) return
    try {
      process.kill(-proc.pid, 'SIGTERM')
    } catch {
      try {
        proc.kill('SIGTERM')
      } catch {}
    }
    await Promise.race([
      new Promise((resolve) => {
        if (proc.exitCode !== null) resolve()
        else proc.once('exit', resolve)
      }),
      sleep(2000),
    ])
    if (proc.exitCode === null) {
      try {
        process.kill(-proc.pid, 'SIGKILL')
      } catch {
        try {
          proc.kill('SIGKILL')
        } catch {}
      }
      await Promise.race([
        new Promise((resolve) => {
          if (proc.exitCode !== null) resolve()
          else proc.once('exit', resolve)
        }),
        sleep(1000),
      ])
    }
  }

  async function httpGet(url) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 10000)
    try {
      const response = await fetch(url, { signal: controller.signal, redirect: 'follow' })
      const text = await response.text()
      return { status: response.status, text }
    } finally {
      clearTimeout(timer)
    }
  }

  try {
    if (!fs.existsSync(DIST)) {
      throw new Error(`dist directory not found: ${DIST}`)
    }
    child = spawn(
      process.platform === 'win32' ? 'npx.cmd' : 'npx',
      ['vitepress', 'preview', 'docs', '--port', String(PORT), '--host', '127.0.0.1'],
      {
        cwd: ROOT,
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
      },
    )
    child.stdout.on('data', (chunk) => {
      previewLogs += chunk.toString()
    })
    child.stderr.on('data', (chunk) => {
      previewLogs += chunk.toString()
    })
    let earlyExit = null
    child.on('exit', (code, signal) => {
      earlyExit = { code, signal }
    })

    let ready = false
    const start = Date.now()
    while (Date.now() - start < 30000) {
      if (earlyExit) {
        throw new Error(
          `preview process exited before becoming ready (code=${earlyExit.code}, signal=${earlyExit.signal}): ${previewLogs.trim().slice(-500)}`,
        )
      }
      try {
        const res = await fetch(`${PREVIEW_URL}/`, { signal: AbortSignal.timeout(1500) })
        await res.text()
        if (res.status >= 200 && res.status < 500) {
          ready = true
          break
        }
      } catch {}
      await sleep(300)
    }
    if (!ready) {
      throw new Error(`preview server did not become ready on ${PREVIEW_URL} within 30s: ${previewLogs.trim().slice(-500)}`)
    }

    for (const route of previewRoutes) {
      try {
        const { status, text } = await httpGet(`${PREVIEW_URL}${route.path}`)
        if (status !== route.status) {
          bugs.push(`GET ${route.path}: expected HTTP ${route.status}, got ${status}`)
        }
        if (route.lang !== null) {
          const langMatch = text.match(/<html\b[^>]*\blang\s*=\s*["']([^"']*)["']/i)
          if (!langMatch) {
            bugs.push(`GET ${route.path}: missing <html lang="...">`)
          } else if (langMatch[1] !== route.lang) {
            bugs.push(`GET ${route.path}: expected <html lang="${route.lang}">, got "${langMatch[1]}"`)
          }
        }
      } catch (error) {
        bugs.push(`GET ${route.path}: request failed (${error.message})`)
      }
    }
  } catch (error) {
    bugs.push(`Live preview check failed: ${error.message}`)
  } finally {
    await killPreview(child)
  }

  addCheck(5, 'Live HTTP Preview Check', bugs, `${previewRoutes.length} routes requested from ${PREVIEW_URL}`)
}

// ---------------------------------------------------------------------------
// Check 6: Dual-theme & time-adaptive switcher audit
// ---------------------------------------------------------------------------
{
  const bugs = []
  const cssPath = path.join(ROOT, 'docs', '.vitepress', 'theme', 'custom.css')
  const DARK_HEXES = ['0f0f13', '111115', '0d0d11', '08080a', '08080b', '0a0a0d']

  if (!fs.existsSync(cssPath)) {
    bugs.push(`custom.css not found: ${cssPath}`)
  } else {
    const css = fs.readFileSync(cssPath, 'utf8')
    // Determine whether a given CSS offset sits inside a `.dark { ... }` block.
    const darkRanges = []
    const darkRe = /\.dark\s*\{/g
    let dm
    while ((dm = darkRe.exec(css)) !== null) {
      let depth = 0
      let start = css.indexOf('{', dm.index)
      for (let i = start; i < css.length; i++) {
        if (css[i] === '{') depth++
        else if (css[i] === '}') {
          depth--
          if (depth === 0) {
            darkRanges.push([start, i])
            break
          }
        }
      }
      darkRe.lastIndex = start
    }
    const insideDark = (idx) => darkRanges.some(([s, e]) => idx >= s && idx <= e)

    const hexRe = new RegExp(`#(?:${DARK_HEXES.join('|')})\\b`, 'gi')
    let hm
    while ((hm = hexRe.exec(css)) !== null) {
      if (insideDark(hm.index)) continue
      const line = css.slice(0, hm.index).split('\n').length
      bugs.push(
        `custom.css:${line}: dark background hex ${hm[0]} leaked outside .dark scope`,
      )
    }

    for (const token of [
      '--omen-switcher-bg',
      '--omen-input-bg',
      '--omen-footer-bg',
      '--omen-panel-bg',
      '--omen-stage-bg',
    ]) {
      if (!css.includes(token)) {
        bugs.push(`custom.css: missing semantic dual-theme token ${token}`)
      }
    }
    for (const selector of ['.VPNavBarAppearance', '.VPNavScreenAppearance']) {
      if (!css.includes(selector)) {
        bugs.push(`custom.css: default VitePress toggle ${selector} is not hidden`)
      }
    }
  }

  // Zero-FOUC head script must be inlined in every built HTML page.
  let headScriptCount = 0
  for (const record of htmlRecords) {
    const hasModeKey = record.html.includes('omen-theme-mode')
    const hasHours = /getHours\(\)/.test(record.html)
    const hasInlineToggle = /classList\.toggle\(\s*['"]dark['"]/.test(record.html)
    const hasAppearanceSync = record.html.includes('vitepress-theme-appearance')
    if (!hasModeKey || !hasHours || !hasInlineToggle || !hasAppearanceSync) {
      const missing = []
      if (!hasModeKey) missing.push('omen-theme-mode')
      if (!hasHours) missing.push('getHours()')
      if (!hasInlineToggle) missing.push("classList.toggle('dark')")
      if (!hasAppearanceSync) missing.push('vitepress-theme-appearance')
      bugs.push(`${record.rel}: head theme script incomplete (missing: ${missing.join(', ')})`)
    } else {
      headScriptCount++
    }
  }

  // ThemeSwitcher markup must be rendered on all 5 locales (nav + mobile screen).
  for (const home of HOMEPAGES) {
    const full = path.join(DIST, home)
    if (!fs.existsSync(full)) {
      bugs.push(`${home}: homepage missing for ThemeSwitcher check`)
      continue
    }
    const html = fs.readFileSync(full, 'utf8')
    if (!html.includes('omen-theme-switcher')) {
      bugs.push(`${home}: ThemeSwitcher markup missing (omen-theme-switcher)`)
    }
    if (!html.includes('omen-theme-switcher__seg')) {
      bugs.push(`${home}: mobile segmented ThemeSwitcher markup missing`)
    }
    if (!/VPHero|VPNav/.test(html)) {
      bugs.push(`${home}: unexpected homepage structure`)
    }
  }

  addCheck(
    6,
    'Dual-Theme & Time-Adaptive Switcher Audit',
    bugs,
    `${headScriptCount}/${htmlRecords.length} pages have inline time-adaptive theme script; ${HOMEPAGES.length} locales checked for ThemeSwitcher markup`,
  )
}

// ---------------------------------------------------------------------------
// Check 7: UI/UX hygiene (missing-glyph icons & empty-filter issue title)
// ---------------------------------------------------------------------------
{
  const bugs = []
  const BANNED_GLYPHS = ['\u2315', '\u29C9']
  const componentFiles = walk(path.join(ROOT, 'docs', '.vitepress', 'theme')).filter((f) =>
    /\.(vue|ts|js|mts|css)$/.test(f),
  )
  for (const record of htmlRecords) {
    for (const glyph of BANNED_GLYPHS) {
      if (record.html.includes(glyph)) {
        bugs.push(`${record.rel}: contains missing-glyph Unicode U+${glyph.codePointAt(0).toString(16).toUpperCase()}`)
      }
    }
    if (record.html.includes('request%3A%20all') || /issues\/new\?title=[^"']*%3A%20all/i.test(record.html)) {
      bugs.push(`${record.rel}: board issue link contains generic "all" filter value in title`)
    }
  }
  for (const file of componentFiles) {
    const src = fs.readFileSync(file, 'utf8')
    for (const glyph of BANNED_GLYPHS) {
      if (src.includes(glyph)) {
        bugs.push(`${path.relative(ROOT, file)}: contains missing-glyph Unicode U+${glyph.codePointAt(0).toString(16).toUpperCase()}`)
      }
    }
  }
  addCheck(
    7,
    'UI/UX Hygiene (No Missing-Glyph Icons & Clean Issue Titles)',
    bugs,
    `${htmlRecords.length} HTML pages and ${componentFiles.length} theme source files scanned`,
  )
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const allBugs = checks.flatMap((check) => check.bugs)
console.log('=== OMEN Space site verification ===')
for (const check of checks) {
  const status = check.bugs.length === 0 ? 'PASS' : 'FAIL'
  console.log(`${status} [${check.id}] ${check.name}${check.detail ? ` — ${check.detail}` : ''}`)
  for (const bug of check.bugs) {
    console.log(`  - ${bug}`)
  }
}
if (allBugs.length > 0) {
  console.log(`\nVerification failed: ${allBugs.length} bug(s) found.`)
  process.exitCode = 1
} else {
  console.log('\nAll checks passed.')
}
