# AGENTS.md

Concise constraints for AI coding agents working in this repository.

## Repository Boundary

- This is the **standalone website repository** (`omen-space-site`) for OMEN Space, built with VitePress and deployed to Cloudflare Workers Static Assets.
- Application, driver, GUI, CLI and hardware changes belong to the upstream repository `omenspace/omen-space` — never implement them here.
- Generated / local-only paths are untracked: `node_modules/`, `docs/.vitepress/cache/`, `docs/.vitepress/dist/`, `.wrangler/`. Never commit them and never edit build output as a source of truth.

## Hard Constraints

1. **5-Locale Parity** — every page and route must exist in all five locales: English (`docs/`), Simplified Chinese (`docs/zh/`), Turkish (`docs/tr/`), Spanish (`docs/es/`), Italian (`docs/it/`). Adding or editing one locale requires the same change in the other four, with matching filenames and heading structure.
2. **No Cross-Locale Leakage** — content pages must never link to another locale's route. Only the language switcher may cross locales. Always use locale-prefixed links (`/zh/...`, `/tr/...`, `/es/...`, `/it/...`); English uses root paths. Never emit `.html` suffixes (`cleanUrls: true`).
3. **SEO & Metadata** — every page needs a locale-appropriate `title` and `description`; keep canonical, hreflang, JSON-LD, `sitemap.xml` and `robots.txt` intact. Do not introduce hardcoded production URLs that conflict with `https://omenspace.github.gv.uy`.
4. **Theme & Anti-FOUC** — the time-adaptive light/dark theme script must stay inlined in the page `<head>` and run before first paint. Never move theme initialization into client-only lifecycle hooks or external deferred bundles.
5. **UI Hygiene** — no missing-glyph icon characters, no empty-filter issue titles, no raw `{{ }}` interpolation in Markdown prose. Use inline SVG for icons; reference images with explicit `width` and `height` to prevent layout shift.
6. **Cache Headers** — keep `docs/public/_headers` caching `/assets/*` and `/images/*` as `public, max-age=31536000, immutable`. HTML must never be strongly cached.

## Verification Command

```bash
npm run build && npm run verify
```

`npm run verify` runs the 7 automated checks in `scripts/verify-site.mjs` (route parity, internal links/assets, cross-locale leakage, SEO/metadata, live HTTP preview, theme switcher, UI hygiene). All 7 must pass before any change is considered complete.
