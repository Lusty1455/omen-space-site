# OMEN Space Official Website & Documentation Site

🌐 **English** · [简体中文](./readme/README.zh-CN.md) · [Türkçe](./readme/README.tr.md) · [Español](./readme/README.es.md) · [Italiano](./readme/README.it.md)

This repository is the **standalone official website and documentation site** for [OMEN Space](https://github.com/omenspace/omen-space), served live at <https://omenspace.github.gv.uy>.

It is deliberately kept independent from the upstream `omen-space` repository: static site assets, SEO configuration and translation copy never enter the upstream main repository. Any application, driver, GUI, CLI or hardware change must be submitted to the upstream repository instead.

## Key Features

- **Full 5-language parity**: Simplified Chinese, English, Türkçe, Español and Italiano share identical page structure and navigation.
- **Board support checker**: filter verified compatible boards in real time by model and board ID, powered by upstream `boards.json`.
- **Multi-channel install tabs**: switch between AUR, Debian package and source build instructions with one-click copyable commands.
- **Time-adaptive theme**: automatically picks light or dark mode based on local time, injected before first paint to avoid flashing.

## Tech Stack

| Component | Description |
| --- | --- |
| Documentation framework | VitePress (`cleanUrls: true`, static pages without the `.html` suffix) |
| Frontend components | Vue 3 single-file components registered via `docs/.vitepress/theme/index.ts` |
| Deployment platform | Cloudflare Workers Static Assets (see `wrangler.jsonc`) |
| Caching strategy | `docs/public/_headers` serves `/assets/*` and `/images/*` with a one-year immutable cache |

## Local Development

```bash
npm install      # install dependencies
npm run dev      # start the local dev server
npm run build    # build production output into docs/.vitepress/dist
npm run preview  # preview the built site locally
npm run verify   # run the 7 automated site checks
npm run sync     # sync upstream board data and release metadata
```

## Contributing & Maintenance

- Contributing (directory conventions, documentation rules, pre-commit checks): [CONTRIBUTING.md](./CONTRIBUTING.md)
- Maintaining (commands, deployment and caching, upstream sync, release flow): [MAINTAINING.md](./MAINTAINING.md)
