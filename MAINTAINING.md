# 维护指南

本文件面向仓库维护者，说明日常命令、部署与缓存配置、上游数据同步机制以及发布流程。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 VitePress 本地开发服务器（热更新） |
| `npm run build` | 构建生产产物到 `docs/.vitepress/dist` |
| `npm run preview` | 本地预览已构建的站点产物 |
| `npm run verify` | 运行 `scripts/verify-site.mjs` 的 7 项自动化校验 |
| `npm run sync` | 运行 `scripts/sync-upstream.mjs`，从上游 `omenspace/omen-space` 同步主板数据与版本信息 |
| `npm run deploy` | 先构建再通过 `wrangler deploy` 发布到 Cloudflare Workers |

## 部署与缓存配置

- **部署配置**：`wrangler.jsonc`
  - `name`: `omen-space-site`
  - `assets.directory`: `./docs/.vitepress/dist`
  - `assets.not_found_handling`: `404-page`（未匹配路径返回构建产物中的 `404.html`，保留真实 404 语义）
  - `routes`: `{ pattern: "omenspace.github.gv.uy", custom_domain: true }`
- **缓存响应头**：`docs/public/_headers`（构建后复制为 `dist/_headers`）
  - `/assets/*` 与 `/images/*` 均设置 `Cache-Control: public, max-age=31536000, immutable`；HTML 不设置强缓存，确保页面与 SEO 标签在每次部署后立即生效。
- **凭据配置**：
  - 本地部署：执行 `wrangler login` 完成 OAuth 登录。
  - CI 部署：在 GitHub 仓库 Secrets 中配置 `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID`；若未配置 `CLOUDFLARE_API_TOKEN`，工作流会输出提示并跳过部署步骤。

## 同步上游数据与版本更新

### 自动同步（推荐）

`npm run sync` 对应 `scripts/sync-upstream.mjs`，由 `.github/workflows/sync-upstream.yml` 每日定时（UTC 03:17）以及手动 `workflow_dispatch` 触发执行，具体行为：

- 从上游 `omenspace/omen-space` 拉取最新 `boards.json`，写入 `docs/.vitepress/data/boards.json`。
- 拉取最新 Release tag 与主板统计数量，写入 `docs/.vitepress/data/upstream.json`（含 `releaseTag`、`boardsCount`、`verifiedBoardsCount`、`upstreamDocsSha`）。
- 同步更新 5 个语言首页 `docs/index.md` 与 `docs/{zh,tr,es,it}/index.md` 中的机型 / 已验证主板数量文案。
- 检测上游 `docs/*.md` 是否有变更：若有变更，则创建或追加标题以 `[Upstream Docs]` 开头的 Issue 提醒维护者人工审阅并移植相关文档更新。
- 有变更时自动执行构建与校验，提交并推送同步提交，随后部署到 Cloudflare Workers。

### 站点部署工作流

`.github/workflows/deploy.yml` 在推送到 `main` 分支（忽略 `README.md` 与 `readme/**` 变更）以及 Pull Request 时触发：自动执行 `npm run build` 与 `npm run verify`；非 PR 事件且已配置凭据时自动执行 `wrangler deploy`。

### 截图更新（手动）

- 将新截图转为 WebP 放入 `docs/public/images/*.webp`。
- 若涉及首页画廊，请在 `docs/.vitepress/theme/components/Gallery.vue` 中同步更新对应的 `src`、`width` 与 `height`，避免布局抖动。
- 站点图标 / 品牌图使用 `docs/public/images/omenspace-64.webp`，替换时请保持文件名与尺寸规格不变。

## 发布流程

```bash
npm run build && npm run verify && npm run deploy
```

- `npm run verify` 覆盖 `scripts/verify-site.mjs` 中的 7 项自动化校验：1) 五语言路由对等；2) 内部链接与资源；3) 跨语言泄漏审计；4) SEO、canonical、hreflang、JSON-LD、sitemap、robots 与响应头；5) 实时 HTTP 预览检查；6) 双主题与时间自适应切换器审计；7) UI/UX 规范检查（图标缺字与空筛选标题）。
- 全部通过后再执行 `npm run deploy` 发布到 Cloudflare Workers；推送到 `main` 后也会由 `.github/workflows/deploy.yml` 自动完成校验与部署。
