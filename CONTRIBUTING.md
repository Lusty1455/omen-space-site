# Contributing Guide / 贡献指南

🌐 [English](#english) · [简体中文](#简体中文)

---

## English

Welcome! Contributions to improve translations, fix documentation, or enhance the OMEN Space website experience are always appreciated. By participating, you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

> For issues or pull requests regarding the OMEN Space app itself (daemon, kernel driver, GUI/CLI, or hardware support), please submit them directly to the upstream repository: [omenspace/omen-space](https://github.com/omenspace/omen-space).

### Directory Overview

- `docs/guide/`: English source documentation
- `docs/{zh,tr,es,it}/guide/`: Localized documentation for each language
- `docs/public/images/`: Screenshots and image assets (reference `.webp` on the site)
- `docs/.vitepress/config.mts`: Navigation, sidebars, localization, and SEO configuration
- `docs/.vitepress/theme/`: Custom theme styles and Vue components

### Documentation & Editing Guidelines

1. **Keep 5-Locale Routes Strictly Symmetric**
   - When adding an English guide `docs/guide/foo.md`, add matching files under `docs/{zh,tr,es,it}/guide/foo.md` and update each locale's `sidebar` in `docs/.vitepress/config.mts`.
2. **Use Locale-Prefixed Clean URLs (No `.html`)**
   - The site uses `cleanUrls`. Keep internal links within the current locale prefix and without `.html` (e.g., `/zh/guide/install`, not `/guide/install` or `/zh/guide/install.html`).
3. **Preserve Page Titles & Descriptions**
   - Every page must have a non-empty `title` and `description`. Do not hardcode titles in `boards/[id].md`—they are generated dynamically from `boards.json`.
4. **Avoid Raw Vue Interpolation**
   - If you need to show `{{ }}` in prose, wrap it in inline code or a fenced code block so it is not flagged by the verifier.
5. **Images & Icons**
   - New screenshots must include a `.webp` version and declare explicit `width` / `height` in `Gallery.vue`.
   - Use inline SVG for UI icons instead of fallback-prone Unicode glyphs (such as `⌕` or `⧉`).

### Pre-PR Verification

Before opening a pull request, always run the full build and verification suite locally:

```bash
npm run build && npm run verify
```

`npm run verify` checks 5-locale route parity, dead links and missing assets, cross-locale link leakage, SEO/canonical/hreflang/sitemap, live preview HTTP status codes, dual-theme compliance, and UI hygiene.

---

## 简体中文

欢迎为 OMEN Space 官网与文档站补充翻译、修正文档或改进页面体验。参与本项目协作即表示同意遵守我们的 [行为准则（Code of Conduct）](./CODE_OF_CONDUCT.md)。

> 软件本体、驱动、GUI/CLI 或硬件适配相关的问题与 PR，请直接提交到上游主仓库：[omenspace/omen-space](https://github.com/omenspace/omen-space)。

### 目录速览

- `docs/guide/`：英文源文档
- `docs/{zh,tr,es,it}/guide/`：对应语言的本地化文档
- `docs/public/images/`：页面截图与图片资源（站内引用 `.webp`）
- `docs/.vitepress/config.mts`：导航、侧边栏、多语言与 SEO 配置
- `docs/.vitepress/theme/`：自定义主题样式与 Vue 组件

### 修改与新增文档规范

1. **5 语言路由必须严格对等**
   - 新增英文文档 `docs/guide/foo.md` 时，需同步新增 `docs/{zh,tr,es,it}/guide/foo.md`，并在 `docs/.vitepress/config.mts` 中更新各语言的 `sidebar`。
2. **站内链接使用当前语言前缀且不带 `.html`**
   - 站点启用了 `cleanUrls`，中文文档内链请写 `/zh/guide/install`，不要写 `/guide/install` 或 `/zh/guide/install.html`。
3. **保留页面标题与描述**
   - 每篇文档需有非空的 `title` 与 `description`；`boards/[id].md` 的标题由 `boards.json` 动态生成，请勿写死。
4. **避免裸露 Vue 模板语法**
   - 正文中如需展示 `{{ }}`，请放在行内代码或代码块中，否则会被巡检拦截。
5. **图片与图标**
   - 新增截图需同时提供 `.webp` 并在 `Gallery.vue` 中声明 `width` / `height`。
   - 界面图标请使用内联 SVG，避免使用容易缺字的特殊符号（如 `⌕`、`⧉`）。

### 提交前检查

提交 PR 前请务必在本地跑通构建与巡检：

```bash
npm run build && npm run verify
```

`npm run verify` 会自动检查多语言路由对等、死链与资源缺失、跨语言链接泄漏、SEO/Sitemap、本地 HTTP 状态码及主题合规性。
