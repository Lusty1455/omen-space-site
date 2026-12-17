#!/usr/bin/env node
/**
 * Sync upstream metadata from omenspace/omen-space into the site.
 *
 * Zero external dependencies (Node.js >= 20 built-in fetch + fs).
 *
 * Usage:
 *   node scripts/sync-upstream.mjs [--dry-run]
 *
 * Environment:
 *   GITHUB_TOKEN   Optional GitHub token (raises rate limit, avoids 403s).
 *   GITHUB_OUTPUT  Optional path used by GitHub Actions to emit step outputs.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA_DIR = path.join(ROOT, 'docs', '.vitepress', 'data')
const BOARDS_FILE = path.join(DATA_DIR, 'boards.json')
const UPSTREAM_FILE = path.join(DATA_DIR, 'upstream.json')

const UPSTREAM_REPO = 'omenspace/omen-space'
const API_BASE = `https://api.github.com/repos/${UPSTREAM_REPO}`
const RAW_BOARDS_URL = `https://raw.githubusercontent.com/${UPSTREAM_REPO}/main/src/omen-space-daemon/src/boards.json`

const DRY_RUN = process.argv.includes('--dry-run')

const HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'omen-space-site-sync',
}
if (process.env.GITHUB_TOKEN) {
  HEADERS.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
}

const LOCALES = [
  { file: 'docs/index.md', re: /(\d+)( Models \/ )(\d+)( Verified Boards)/, join: (m, v) => `${m} Models / ${v} Verified Boards` },
  { file: 'docs/zh/index.md', re: /(\d+)( 款机型 \/ )(\d+)( 块已验证主板)/, join: (m, v) => `${m} 款机型 / ${v} 块已验证主板` },
  { file: 'docs/tr/index.md', re: /(\d+)( Model \/ )(\d+)( Doğrulanmış Anakart)/, join: (m, v) => `${m} Model / ${v} Doğrulanmış Anakart` },
  { file: 'docs/es/index.md', re: /(\d+)( modelos \/ )(\d+)( placas verificadas)/, join: (m, v) => `${m} modelos / ${v} placas verificadas` },
  { file: 'docs/it/index.md', re: /(\d+)( modelli \/ )(\d+)( schede madri verificate)/, join: (m, v) => `${m} modelli / ${v} schede madri verificate` },
]

function log(...args) {
  console.log('[sync-upstream]', ...args)
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`GET ${url} -> HTTP ${res.status} ${res.statusText}${body ? `: ${body.slice(0, 200)}` : ''}`)
  }
  return res.json()
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': HEADERS['User-Agent'] } })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`GET ${url} -> HTTP ${res.status} ${res.statusText}${body ? `: ${body.slice(0, 200)}` : ''}`)
  }
  return res.text()
}

function readJsonIfExists(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

function countBoards(boards) {
  return {
    boardsCount: Array.isArray(boards.models) ? boards.models.length : 0,
    verifiedBoardsCount: Array.isArray(boards.verified_boards) ? boards.verified_boards.length : 0,
  }
}

function updateTrustStrip(boardsCount, verifiedBoardsCount) {
  const updated = []
  for (const locale of LOCALES) {
    const file = path.join(ROOT, locale.file)
    if (!fs.existsSync(file)) {
      log(`skip missing ${locale.file}`)
      continue
    }
    const before = fs.readFileSync(file, 'utf8')
    const match = before.match(locale.re)
    if (!match) {
      log(`no trust-strip match in ${locale.file}`)
      continue
    }
    const next = before.replace(locale.re, (_, _m, _sep, _v, _tail) => locale.join(boardsCount, verifiedBoardsCount))
    if (next !== before) {
      updated.push(locale.file)
      if (!DRY_RUN) fs.writeFileSync(file, next)
      log(`${DRY_RUN ? 'would update' : 'updated'} trust strip in ${locale.file}`)
    }
  }
  return updated
}

function appendOutput(key, value) {
  const outPath = process.env.GITHUB_OUTPUT
  if (!outPath) return
  const safe = String(value ?? '').replace(/[\r\n]+/g, ' ')
  fs.appendFileSync(outPath, `${key}=${safe}\n`)
}

async function main() {
  const previousUpstream = readJsonIfExists(UPSTREAM_FILE, {
    repo: UPSTREAM_REPO,
    releaseTag: '',
    boardsCount: 0,
    verifiedBoardsCount: 0,
    upstreamDocsSha: '',
  })

  // 1. Latest release tag
  let releaseTag = previousUpstream.releaseTag || ''
  try {
    const release = await fetchJson(`${API_BASE}/releases/latest`)
    if (release?.tag_name) releaseTag = String(release.tag_name)
    log(`latest release: ${releaseTag || '(unknown)'}`)
  } catch (err) {
    log(`warning: release lookup failed (${err.message}); keeping ${releaseTag || '(empty)'}`)
  }

  // 2. Upstream boards.json
  let boards = readJsonIfExists(BOARDS_FILE, null)
  try {
    const raw = await fetchText(RAW_BOARDS_URL)
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed.models) || parsed.models.length === 0 || !Array.isArray(parsed.verified_boards)) {
      throw new Error('upstream boards.json failed structural validation')
    }
    const formatted = `${JSON.stringify(parsed, null, 4)}\n`
    const current = fs.existsSync(BOARDS_FILE) ? fs.readFileSync(BOARDS_FILE, 'utf8') : ''
    if (formatted !== current) {
      if (!DRY_RUN) fs.writeFileSync(BOARDS_FILE, formatted)
      log(`${DRY_RUN ? 'would update' : 'updated'} boards.json (${parsed.models.length} models, ${parsed.verified_boards.length} verified boards)`)
    } else {
      log('boards.json already up to date')
    }
    boards = parsed
  } catch (err) {
    log(`warning: boards fetch failed (${err.message}); reusing local boards.json`)
  }

  const { boardsCount, verifiedBoardsCount } = countBoards(boards ?? { models: [], verified_boards: [] })
  log(`counts: boardsCount=${boardsCount} verifiedBoardsCount=${verifiedBoardsCount}`)

  // 3. Trust-strip numbers in all 5 index.md files
  if (boardsCount > 0) {
    updateTrustStrip(boardsCount, verifiedBoardsCount)
  }

  // 4. Latest commit touching docs/
  let docsSha = previousUpstream.upstreamDocsSha || ''
  let docsMessage = ''
  try {
    const commits = await fetchJson(`${API_BASE}/commits?path=docs&per_page=1`)
    const latest = Array.isArray(commits) ? commits[0] : null
    if (latest?.sha) {
      docsSha = String(latest.sha)
      docsMessage = String(latest.commit?.message ?? '').split('\n')[0]
    }
    log(`upstream docs HEAD: ${docsSha || '(unknown)'} ${docsMessage ? `— ${docsMessage}` : ''}`)
  } catch (err) {
    log(`warning: docs commit lookup failed (${err.message}); keeping ${docsSha || '(empty)'}`)
  }

  const previousSha = String(previousUpstream.upstreamDocsSha || '')
  let docsChanged = false
  let docsFiles = []

  if (previousSha && docsSha && previousSha !== docsSha) {
    docsChanged = true
    try {
      const compare = await fetchJson(`${API_BASE}/compare/${previousSha}...${docsSha}`)
      docsFiles = (compare?.files ?? [])
        .map((f) => String(f.filename ?? ''))
        .filter((name) => name.startsWith('docs/') && name.endsWith('.md'))
      log(`docs changed: ${docsFiles.length} markdown file(s)`)
    } catch (err) {
      log(`warning: compare lookup failed (${err.message})`)
    }
  }

  appendOutput('docs_changed', docsChanged ? 'true' : 'false')
  appendOutput('docs_old_sha', previousSha)
  appendOutput('docs_new_sha', docsSha)
  appendOutput('docs_files', docsFiles.join(','))
  appendOutput('release_tag', releaseTag)
  appendOutput('boards_count', String(boardsCount))
  appendOutput('verified_boards_count', String(verifiedBoardsCount))

  // 5. Persist upstream.json only on semantic changes (no timestamp churn)
  const nextUpstream = {
    repo: UPSTREAM_REPO,
    releaseTag,
    boardsCount,
    verifiedBoardsCount,
    upstreamDocsSha: docsSha,
  }
  const changed =
    nextUpstream.releaseTag !== (previousUpstream.releaseTag ?? '') ||
    nextUpstream.boardsCount !== (previousUpstream.boardsCount ?? 0) ||
    nextUpstream.verifiedBoardsCount !== (previousUpstream.verifiedBoardsCount ?? 0) ||
    nextUpstream.upstreamDocsSha !== (previousUpstream.upstreamDocsSha ?? '')

  if (changed) {
    if (!DRY_RUN) fs.writeFileSync(UPSTREAM_FILE, `${JSON.stringify(nextUpstream, null, 2)}\n`)
    log(`${DRY_RUN ? 'would update' : 'updated'} docs/.vitepress/data/upstream.json`)
  } else {
    log('upstream.json already up to date')
  }

  log('done')
}

main().catch((err) => {
  console.error('[sync-upstream] fatal:', err)
  process.exit(1)
})
