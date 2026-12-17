# OMEN Space Official Website & Documentation Site

<p>🌐 <strong>English</strong> · <a href="readme/README.zh-CN.md">简体中文</a> · <a href="readme/README.tr.md">Türkçe</a> · <a href="readme/README.es.md">Español</a> · <a href="readme/README.it.md">Italiano</a></p>

This repository is the **standalone official website / documentation site** for [OMEN Space](https://github.com/omenspace/omen-space), served live at <https://omenspace.github.gv.uy>.

- It provides users with a product home page (features, board support lookup, interface previews, one-line install commands) and multilingual documentation (installation, architecture, backend, driver, GUI, CLI, tray, macro keys, contributing guide).
- **Deliberately kept independent from the upstream `omen-space` repository**: static site assets, SEO configuration, and translation copy never enter the upstream main repository, so website changes do not pollute upstream PR branches or commit history. Any upstream code change must be submitted to the `omen-space` repository.

---

## 1. Tech Stack & Deployment Architecture

| Component | Description |
| --- | --- |
| Documentation framework | VitePress (`latest` in `package.json`, currently installed 1.6.4); `cleanUrls: true` emits static pages without the `.html` suffix |
| Frontend components | Vue 3 (3.5.x) single-file components, registered globally via `docs/.vitepress/theme/index.ts` |
| Deployment platform | Cloudflare Workers Static Assets (`wrangler` `latest`, currently 4.175.0) |
| Deployment config | `wrangler.jsonc` |
| Caching & response headers | `docs/public/_headers` (copied to `dist/_headers` after build) |
| Crawler config | `docs/public/robots.txt` + build-generated `sitemap.xml` |

### 1.1 Key `wrangler.jsonc` settings

- `name`: `omen-space-site`
- `assets.directory`: `./docs/.vitepress/dist` (VitePress default output directory)
- `assets.not_found_handling`: `404-page` — unmatched paths return the built `404.html` instead of an SPA fallback, preserving true 404 semantics
- `routes`: `{ pattern: "omenspace.github.gv.uy", custom_domain: true }` — binds the custom domain directly, with no manual `routes`/zone configuration required

### 1.2 `docs/public/_headers` caching strategy

```text
/assets/*   Cache-Control: public, max-age=31536000, immutable
/images/*   Cache-Control: public, max-age=31536000, immutable
```

Content-hashed build artifacts and screenshot assets are cached immutably for one year; HTML is never strongly cached, so pages and SEO tags take effect immediately after every deployment.

---

## 2. Directory Structure at a Glance

```text
.
├── package.json                  # npm scripts and devDependencies (vitepress / wrangler)
├── wrangler.jsonc                # Workers Static Assets deployment config (directory, 404, custom domain)
├── README.md                     # English README (this file)
├── readme/                       # Translated READMEs: README.zh-CN.md / README.tr.md / README.es.md / README.it.md
├── scripts/
│   └── verify-site.mjs           # 7 automated audit gates (npm run verify)
└── docs/
    ├── index.md                  # English home page (with Gallery / BoardChecker / InstallTabs)
    ├── guide/                    # 10 English docs (index / install / architecture / backend /
    │                             #   driver / gui / cli / tray / macro-keys / CONTRIBUTING)
    ├── boards/
    │   ├── [id].md               # Dynamic template for board detail pages
    │   └── [id].paths.ts         # Reuses boardPaths.ts to generate all board routes
    ├── zh/ tr/ es/ it/           # 4 locale directories, mirroring the English structure exactly
    │   ├── index.md
    │   ├── guide/ (10 docs)
    │   └── boards/[id].md + [id].paths.ts
    ├── public/
    │   ├── _headers              # Immutable cache headers for /assets/* and /images/*
    │   ├── robots.txt            # Allow: / + Sitemap pointing at the live domain
    │   └── images/               # Screenshots (original png + compressed webp) and site icon omenspace-64.webp
    └── .vitepress/
        ├── config.mts            # Site / locale / SEO / nav-sidebar / JSON-LD configuration
        ├── data/
        │   ├── boards.json       # Upstream-synced board support data (models / verified_boards / wmaa_abort_prone_boards)
        │   └── boardPaths.ts     # Reads boards.json and dedupes by product_id to generate board routes
        └── theme/
            ├── index.ts          # Extends the default theme and registers 4 global components
            ├── Layout.vue        # Injects ThemeSwitcher into desktop nav and mobile drawer, adds the #features anchor
            ├── custom.css        # Light/dark theming built on two sets of semantic variables
            └── components/
                ├── Gallery.vue        # Home page screenshot gallery (WebP + lightbox)
                ├── BoardChecker.vue   # Board support lookup / filtering (reads boards.json)
                ├── InstallTabs.vue    # Install method switcher (one-line script / build from source, etc.)
                └── ThemeSwitcher.vue  # Light / dark / auto tri-state theme switcher
```

> Note: `docs/.vitepress/cache`, `docs/.vitepress/dist`, `node_modules`, and `.wrangler` are all listed in `.gitignore` and are not committed.

---

## 3. Core Features & Engineering Details

### 3.1 Site-wide 5-language localization

- Languages and paths: English `/`, 简体中文 `/zh/`, Türkçe `/tr/`, Español `/es/`, Italiano `/it/`; the `LOCALES` table in `docs/.vitepress/config.mts` centrally defines `hreflang` / `lang` / `prefix`.
- The language set stays aligned with upstream `omen-types/src/i18n.rs`, so the site never diverges from the languages the desktop app supports.
- Scale: **596 static HTML pages** in the build output; **10 documents per language** (`docs/guide/*.md` plus 4 localized mirrors); `docs/.vitepress/data/boards.json` holds **108 unique board IDs** (lowercased and deduped by `product_id`), from which `getBoardPaths()` in `boardPaths.ts` auto-generates **5 × 108 individual board detail pages**.
- Zero 404s when switching languages: every locale has a perfectly symmetric path set, and `hreflang` plus language dropdown links are built directly from `prefix`, so no page exists in only some languages.

### 3.2 Home page structure and the 4 custom components

`docs/index.md` follows a conversion-oriented section order: **Hero + 2×2 equal-height trust bar → `#gallery` (screenshot gallery) → `#boards` (supported-board quick lookup) → `#install` (one-line install) → `#features` (6 core feature cards)** (the `#features` anchor ID is added by `Layout.vue` after mount onto `.VPHome .VPFeatures`).

- **`Gallery.vue`**: an interactive gallery of 9 core interface screenshots (reads `/images/*.webp` and declares explicit `width`/`height` to prevent CLS), with tab switching, prev/next arrows, keyboard `←`/`→` navigation, and click-to-open fullscreen lightbox zoom (`Esc` or clicking the overlay closes it); a centered flex stage keeps smaller images such as `overlay.webp` from being stretched or distorted.
- **`BoardChecker.vue`**: directly does `import boardsData from '../../data/boards.json'` (108 models / 95 hardware-verified), supports filtering by board ID / model name / family, one-click copy of the `cat /sys/devices/virtual/dmi/id/board_name` lookup command, shows 12 cards by default with one-click expand-all (eliminating nested scrolling), highlights the `product_id` badge, and displays a two-line truncated `notes` summary to distinguish models with identical names; clicking navigates straight to the dedicated board detail page, and the empty state auto-prefills the GitHub Issue title (the default `all` concatenation bug is already avoided).
- **`InstallTabs.vue`**: one-click switching and copying between `Stable` / `Canary` / `Arch Linux` / `NixOS`; command blocks use `white-space: pre; overflow-x: auto` so arguments never break across lines; includes an `Inspect install.sh` source-review entry point and a link to the localized installation docs.
- **`ThemeSwitcher.vue`**: supports **Auto (light 07:00–18:59 / dark 19:00–06:59, resyncing every 60 seconds and whenever the page regains focus)** plus **manual light / dark** tri-state switching, persisted under the `omen-theme-mode` key in `localStorage`, with a neutral low-saturation badge; `Layout.vue` mounts it into both `#nav-bar-content-after` and `#nav-screen-content-after`.
- **`custom.css`**: defines two sets of semantic variables for `:root` and `.dark` (`--omen-switcher-bg`, `--omen-input-bg`, `--omen-footer-bg`, `--omen-panel-bg`, `--omen-stage-bg`) and hides the default VitePress switcher (`.VPNavBarAppearance` / `.VPNavScreenAppearance`) so two theme entry points never appear; it also constrains `/boards/[id]` tables and long text to local scrolling, eliminating page-level horizontal scrollbars.

### 3.3 SEO, visual, and performance optimizations

- **SEO**: `cleanUrls` emits clean URLs; `sitemap.xml` is generated by VitePress with `hostname: https://omenspace.github.gv.uy`; `robots.txt` points at the sitemap; `transformHead()` dynamically generates an absolute `https` `canonical` and **6 `hreflang` entries** (`en` / `zh-CN` / `tr` / `es` / `it` / `x-default`) for every page; the home pages additionally inject `SoftwareApplication` JSON-LD (including `inLanguage`).
- **Social sharing**: site-wide `og:type` / `og:site_name` / `og:title` / `og:description` / `og:image` / `og:url` and `twitter:card=summary_large_image` tags; `transformPageData()` writes a real `model_name` title and a localized description for every board page based on `boards.json`.
- **Zero-FOUC theming**: the inline script in `config.mts`'s `head` reads `omen-theme-mode` before first paint, evaluates the auto window via `getHours()` (19:00–07:00 counts as night), runs `classList.toggle('dark', ...)`, and syncs `vitepress-theme-appearance`.
- **Icons**: the `⌕` (search) and `⧉` (copy) characters, which previously relied on font fallback, have been replaced with inline SVGs, eliminating missing-glyph boxes (this constraint is enforced by audit check 7).
- **Image weight**:
  - Gallery screenshots were all converted to WebP: PNG totaled roughly 686 KB → WebP roughly 307 KB (**-55.2%**).
  - The nav logo moved to `docs/public/images/omenspace-64.webp`: 121 KB → 922 B (**-99.2%**).

---

## 4. Automated Audit Gates (`npm run verify`)

`scripts/verify-site.mjs` reads `docs/.vitepress/dist` directly and spins up `vitepress preview --port 4173` on demand for real HTTP validation; any single failure results in `exit code 1`. There are 7 checks in total:

| # | Check | What is validated |
| --- | --- | --- |
| 1 | 5-Locale Route Parity | Using the root locale (English) `index.html`, `guide/*.html`, and `boards/*.html` as the baseline, asserts that identically named routes exist under `zh/`, `tr/`, `es/`, and `it/` |
| 2 | Internal Links & Assets | After stripping `<script>`/`<style>`/comments, validates that every internal `<a href>` resolves to HTML and every `<img src>` resolves to a real file inside `dist` |
| 3 | Cross-Locale Leakage Audit | In the `<main>`/`<aside>`/`<header>` of non-English pages, excluding language-switcher class names, checks that links to `/guide` and `/boards` carry the current locale prefix and never point at another locale |
| 4 | SEO, Canonical, Hreflang, JSON-LD, Sitemap, Robots, Headers | Asserts that `sitemap.xml`, `robots.txt`, `_headers`, and `404.html` exist; every page has a non-empty `<title>` and `meta description`; `canonical` is absolute https with no `.html` and no redundant `//`; exactly 6 `hreflang` entries (`en, zh-CN, tr, es, it, x-default`); all 5 home pages have parsable `application/ld+json`; no unrendered `{{ }}` interpolation remains in visible text |
| 5 | Live HTTP Preview Check | Starts the local preview and requests 18 routes (5 home pages, 5 doc pages, 5 `/boards/88f7` pages, `sitemap.xml`, `robots.txt`, and one path that must return 404), validating status codes and that `<html lang>` matches expectations (`en-US`/`zh-CN`/`tr-TR`/`es-ES`/`it-IT`) |
| 6 | Dual-Theme & Time-Adaptive Switcher Audit | Checks that dark background hex values (`0f0f13` and friends) in `custom.css` never leak outside the `.dark` scope; that the 5 semantic variables exist; that the default VitePress theme switcher is hidden; that every HTML page contains the four elements of the inline theme script (`omen-theme-mode`, `getHours()`, `classList.toggle('dark')`, `vitepress-theme-appearance`); and that all 5 home pages render `omen-theme-switcher` and the mobile `omen-theme-switcher__seg` |
| 7 | UI/UX Hygiene | Neither the site HTML nor the `docs/.vitepress/theme` source may contain the missing-glyph characters `U+2315` (`⌕`) and `U+29C9` (`⧉`); board feedback link titles must not contain the generic `all` filter value (`request%3A%20all`) |

---

## 5. Day-to-Day Maintenance Runbook (SOP)

### 5.1 Common commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies (`vitepress`, `wrangler`) |
| `npm run dev` | Start the local dev server (`vitepress dev docs`) |
| `npm run build` | Build the static site into `docs/.vitepress/dist` (`vitepress build docs`) |
| `npm run preview` | Preview the built output locally (`vitepress preview docs`) |
| `npm run verify` | Run the 7 audit checks in `scripts/verify-site.mjs` (**requires `npm run build` first**) |
| `npm run deploy` | Build and deploy to Cloudflare (`vitepress build docs && wrangler deploy`) |

> This repository currently has **no** dedicated sync/conversion scripts (`scripts/` contains only `verify-site.mjs`); upstream data sync and image compression are one-off manual operations, described below.

### 5.2 Syncing upstream data and version updates

1. **Board support data `docs/.vitepress/data/boards.json`**
   - Sync and overwrite this file from the board data source in the upstream `omen-space` repository, preserving the top-level structure `models` / `verified_boards` / `wmaa_abort_prone_boards`.
   - Each `models` record needs at least `product_id`, `model_name`, `model_year`, and `family` (`boardPaths.ts` and the `BoardMeta` type in `config.mts` depend on these fields).
   - After overwriting, the route count automatically follows the number of unique `product_id` values — **no** manual page additions are needed; after building, use audit checks 1 and 2 to confirm board pages exist in all 5 languages.
2. **Release version number**
   - The version number is hardcoded in the `v2.8.2` entries of each locale's `themeConfig.nav`, located in `docs/.vitepress/config.mts` (6 places in total: the root `themeConfig.nav` plus `locales.root/zh/tr/es/it`'s `themeConfig.nav`).
   - All links point to `RELEASE = https://github.com/omenspace/omen-space/releases/latest`, so usually only the version string in the label needs changing.
3. **Documentation content**
   - English source: `docs/guide/*.md`; translations: `docs/{zh,tr,es,it}/guide/*.md` (10 files each, filenames kept identical to the English ones).
4. **Screenshots and image assets**
   - Both originals and compressed files live in `docs/public/images/`, following the naming convention `xxx.png` (original) + `xxx.webp` (what the site actually references).
   - When adding a screenshot: supply the `.webp` as well, and add the `src` plus explicit `width`/`height` to the image array in `docs/.vitepress/theme/components/Gallery.vue` (to prevent CLS).
   - The nav logo is `docs/public/images/omenspace-64.webp`, referenced via `themeConfig.logo` in `config.mts`.
5. **After adding/removing routes**
   - If you add a documentation page: update the matching locale `sidebar` in `config.mts` (`guideSidebarEn/Zh/Tr/Es/It`) and add identically named files in all 5 languages.
   - When done, run `npm run build` → `npm run verify` → `npm run deploy` in order.

### 5.3 Notes for editing multilingual documentation

- **Filenames must be strictly equivalent across all 5 languages**: adding `docs/guide/foo.md` in English requires also adding `docs/zh/guide/foo.md`, `docs/tr/guide/foo.md`, `docs/es/guide/foo.md`, and `docs/it/guide/foo.md`, otherwise audit check 1 (5-Locale Route Parity) fails.
- **Internal links must carry the current locale prefix**: in `zh` docs write `/zh/guide/xxx`, never `/guide/xxx` or `/tr/guide/xxx`, otherwise audit check 3 (cross-locale leakage) fails; language-switcher regions are exempt.
- **Links and images must not point at non-existent targets**: with `cleanUrls`, link to `/zh/guide/install` (no `.html`), and reference images as `/images/xxx.webp` with the file present in `docs/public/images/`, otherwise audit check 2 fails.
- **Keep frontmatter and titles**: every page needs a non-empty `title` and `description` (or must have them generated by `transformPageData()` for board pages), otherwise audit check 4 fails; do not hardcode a title in `boards/[id].md` — let `boards.json` drive it.
- **Avoid bare `{{ }}`**: to show Vue interpolation syntax in prose, wrap it in a code block or `<pre>`/`<code>`, otherwise audit check 4 flags it as unrendered interpolation leakage.
- **Do not introduce missing-glyph symbols**: use inline SVG for search/copy icons instead of `⌕` (U+2315) or `⧉` (U+29C9).
- **Dark values belong only inside the `.dark` scope**: when adding style variables, reuse the existing `--omen-*` semantic variables in `custom.css` rather than writing dark background hex values into light rules, otherwise audit check 6 fails.
- **Board feedback links**: the filter value must never be concatenated into the generic `all` value in the Issue title (audit check 7).

### 5.4 Maintenance red lines

- **Never** write any API token, Cloudflare API key, account ID, email password, or other secret into this repository (`wrangler.jsonc`, `config.mts`, any file under `docs/`, the README, or commit messages); deployment credentials come only from local environment variables or `wrangler login`.
- **Never** commit site code, translation copy, SEO configuration, or static assets to the upstream `omen-space` repository, to avoid polluting upstream PR branches; upstream code changes should likewise be submitted to the `omen-space` repository.
- Be careful when changing the caching strategy in `docs/public/_headers`: use `immutable` only for hashed `/assets/*` and unchanging `/images/*`, and never strongly cache HTML.
- Every release must pass all 7 checks via `npm run build && npm run verify` before running `npm run deploy`.
