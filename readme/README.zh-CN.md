# OMEN Space 官网与在线文档站

<p>🌐 <a href="../README.md">English</a> · <strong>简体中文</strong> · <a href="README.tr.md">Türkçe</a> · <a href="README.es.md">Español</a> · <a href="README.it.md">Italiano</a></p>

本仓库是 [OMEN Space](https://github.com/omenspace/omen-space) 的**独立官网 / 文档站**仓库，线上地址：<https://omenspace.github.gv.uy>。

- 面向用户提供产品首页（功能、机型支持查询、界面预览、一键安装命令）与多语言文档（安装、架构、后端、驱动、GUI、CLI、托盘、宏按键、贡献指南）。
- **刻意独立于上游 `omen-space` 仓库**：静态站点资源、SEO 配置与翻译文案不进入上游主仓库，避免为官网改动污染上游 PR 分支与提交历史。任何上游代码改动请回到 `omen-space` 仓库提交。

---

## 1. 技术栈与部署架构

| 组件 | 说明 |
| --- | --- |
| 文档框架 | VitePress（`package.json` 中为 `latest`，当前安装版本 1.6.4），`cleanUrls: true` 输出无 `.html` 后缀的静态页面 |
| 前端组件 | Vue 3（3.5.x）单文件组件，通过 `docs/.vitepress/theme/index.ts` 注册为全局组件 |
| 部署平台 | Cloudflare Workers Static Assets（`wrangler` `latest`，当前 4.175.0） |
| 部署配置 | `wrangler.jsonc` |
| 缓存与响应头 | `docs/public/_headers`（构建后复制到 `dist/_headers`） |
| 抓取配置 | `docs/public/robots.txt` + 构建生成的 `sitemap.xml` |

### 1.1 `wrangler.jsonc` 关键配置

- `name`: `omen-space-site`
- `assets.directory`: `./docs/.vitepress/dist`（VitePress 默认输出目录）
- `assets.not_found_handling`: `404-page` —— 未匹配路径返回构建产物中的 `404.html`，而非 SPA 回退，保证真实 404 语义
- `routes`: `{ pattern: "omenspace.github.gv.uy", custom_domain: true }` —— 直接绑定自定义域名，无需额外的 `routes`/zone 手工配置

### 1.2 `docs/public/_headers` 缓存策略

```text
/assets/*   Cache-Control: public, max-age=31536000, immutable
/images/*   Cache-Control: public, max-age=31536000, immutable
```

带内容哈希的构建产物与截图资源均按一年不可变缓存；HTML 不设置强缓存，因此每次部署后页面与 SEO 标签立即生效。

---

## 2. 目录结构速览

```text
.
├── package.json                  # npm scripts 与 devDependencies（vitepress / wrangler）
├── wrangler.jsonc                # Workers Static Assets 部署配置（目录、404、自定义域名）
├── README.md                     # 英文 README
├── readme/                       # 各语言 README：README.zh-CN.md / README.tr.md / README.es.md / README.it.md
├── scripts/
│   └── verify-site.mjs           # 7 项自动化巡检门禁（npm run verify）
└── docs/
    ├── index.md                  # 英文首页（含 Gallery / BoardChecker / InstallTabs）
    ├── guide/                    # 英文文档 10 篇（index / install / architecture / backend /
    │                             #   driver / gui / cli / tray / macro-keys / CONTRIBUTING）
    ├── boards/
    │   ├── [id].md               # 主板详情页动态模板
    │   └── [id].paths.ts         # 复用 boardPaths.ts 生成全部主板路由
    ├── zh/ tr/ es/ it/           # 4 个本地化目录，结构与英文完全镜像
    │   ├── index.md
    │   ├── guide/（10 篇）
    │   └── boards/[id].md + [id].paths.ts
    ├── public/
    │   ├── _headers              # /assets/* 与 /images/* 不可变缓存头
    │   ├── robots.txt            # Allow: / + Sitemap 指向线上域名
    │   └── images/               # 截图（png 原图 + webp 压缩版）与站点图标 omenspace-64.webp
    └── .vitepress/
        ├── config.mts            # 站点/多语言/SEO/导航侧栏/JSON-LD 配置
        ├── data/
        │   ├── boards.json       # 上游同步的主板支持数据（models / verified_boards / wmaa_abort_prone_boards）
        │   └── boardPaths.ts     # 读取 boards.json 并按 product_id 去重生成主板路由
        └── theme/
            ├── index.ts          # 继承默认主题并注册 4 个全局组件
            ├── Layout.vue        # 注入 ThemeSwitcher 到桌面导航与移动抽屉，并补齐 #features 锚点
            ├── custom.css        # 双套语义变量的明/暗主题样式
            └── components/
                ├── Gallery.vue        # 首页截图画廊（WebP + 灯箱）
                ├── BoardChecker.vue   # 主板支持查询/筛选（读取 boards.json）
                ├── InstallTabs.vue    # 安装方式切换（一键脚本 / 源码构建等）
                └── ThemeSwitcher.vue  # 明/暗/自动三态主题切换
```

> 说明：`docs/.vitepress/cache`、`docs/.vitepress/dist`、`node_modules`、`.wrangler` 均在 `.gitignore` 中，不入库。

---

## 3. 核心功能与工程细节

### 3.1 全站 5 语言本地化

- 语言与路径：English `/`、简体中文 `/zh/`、Türkçe `/tr/`、Español `/es/`、Italiano `/it/`，在 `docs/.vitepress/config.mts` 的 `LOCALES` 表中集中定义 `hreflang` / `lang` / `prefix`。
- 与上游 `omen-types/src/i18n.rs` 的语言集合保持对齐，避免站点与桌面端支持语言不一致。
- 规模：构建产物 **596 个静态 HTML 页面**；每个语言 **10 篇文档**（`docs/guide/*.md` 及 4 份本地化镜像）；`docs/.vitepress/data/boards.json` 共 **108 个唯一主板 ID**（按 `product_id` 小写去重），由 `boardPaths.ts` 的 `getBoardPaths()` 自动生成 **5 × 108 个独立主板详情页**。
- 语言切换零 404：所有语言的路径集合完全对称，`hreflang` 与语言下拉链接直接由 `prefix` 拼接得到，不存在只在部分语言存在的页面。

### 3.2 首页结构与 4 个自定义组件

`docs/index.md` 采用面向转化的分区顺序：**Hero + 2×2 等高信任背书条 → `#gallery`（截图画廊）→ `#boards`（支持机型快查）→ `#install`（一键安装）→ `#features`（6 张核心特性卡）**（`#features` 由 `Layout.vue` 在挂载后给 `.VPHome .VPFeatures` 补齐锚点 ID）。

- **`Gallery.vue`**：9 张核心界面截图交互式画廊（读取 `/images/*.webp` 并声明显式 `width`/`height` 防 CLS），支持 Tab 切换、左右箭头、键盘 `←`/`→` 切换与点击全屏 Lightbox 放大（`Esc` 或遮罩关闭）；居中弹性舞台确保 `overlay.webp` 等小图不被拉伸变形。
- **`BoardChecker.vue`**：直接 `import boardsData from '../../data/boards.json'`（108 款机型 / 95 款硬件已验证），支持主板 ID / 机型名 / 家族筛选、一键复制 `cat /sys/devices/virtual/dmi/id/board_name` 查询命令、默认展示 12 张并支持一键展开全部（消除嵌套滚动）、突出 `product_id` 徽章并展示两行截断 `notes` 摘要区分重名机型、点击直达独立主板详情页、空状态自动预填 GitHub Issue 标题（已规避默认 `all` 拼接异常）。
- **`InstallTabs.vue`**：支持 `Stable` / `Canary` / `Arch Linux` / `NixOS` 一键切换与复制；命令行代码块采用 `white-space: pre; overflow-x: auto` 防止参数折行断裂，附带 `Inspect install.sh` 源码审查入口与本地化安装文档链接。
- **`ThemeSwitcher.vue`**：支持 **Auto（07:00–18:59 浅色 / 19:00–06:59 深色，每 60 秒及切回页面自动同步）** 与 **手动浅色 / 深色** 三态切换，持久化于 `localStorage` 的 `omen-theme-mode` 键，配中性低饱和度角标；`Layout.vue` 将其同时挂载到 `#nav-bar-content-after` 与 `#nav-screen-content-after`。
- **`custom.css`**：为 `:root` 与 `.dark` 定义双套语义变量（`--omen-switcher-bg`、`--omen-input-bg`、`--omen-footer-bg`、`--omen-panel-bg`、`--omen-stage-bg`），并隐藏 VitePress 默认切换器（`.VPNavBarAppearance` / `.VPNavScreenAppearance`），避免出现两个主题入口；同时约束 `/boards/[id]` 表格与长文本局部滚动，消除整页横向滚动条。

### 3.3 SEO、视觉与性能优化

- **SEO**：`cleanUrls` 输出干净 URL；`sitemap.xml` 由 VitePress 以 `hostname: https://omenspace.github.gv.uy` 生成；`robots.txt` 指向 sitemap；`transformHead()` 为每页动态生成绝对 `https` 的 `canonical` 与 **6 条 `hreflang`**（`en` / `zh-CN` / `tr` / `es` / `it` / `x-default`）；首页额外注入 `SoftwareApplication` JSON-LD（含 `inLanguage`）。
- **社交分享**：全站 `og:type` / `og:site_name` / `og:title` / `og:description` / `og:image` / `og:url` 与 `twitter:card=summary_large_image` 等标签；`transformPageData()` 依据 `boards.json` 为每个主板页写入真实 `model_name` 标题与本地化描述。
- **零 FOUC 主题**：`config.mts` 的 `head` 内联脚本在首屏渲染前读取 `omen-theme-mode`，按 `getHours()` 判断自动时段（19:00–07:00 视为夜间），执行 `classList.toggle('dark', ...)` 并同步 `vitepress-theme-appearance`。
- **图标**：原先依赖字体回退的 `⌕`（搜索）与 `⧉`（复制）字符已替换为内联 SVG，消除缺字形方框（该约束已纳入巡检项 7）。
- **图片体积**：
  - 画廊截图统一转 WebP：PNG 合计约 686 KB → WebP 约 307 KB（**-55.2%**）。
  - 导航 Logo 改为 `docs/public/images/omenspace-64.webp`：121 KB → 922 B（**-99.2%**）。

---

## 4. 自动化巡检门禁（`npm run verify`）

`scripts/verify-site.mjs` 直接读取 `docs/.vitepress/dist`，并按需拉起 `vitepress preview --port 4173` 做真实 HTTP 校验；任一项失败即 `exit code 1`。共 7 项：

| # | 检查项 | 校验内容 |
| --- | --- | --- |
| 1 | 5-Locale Route Parity | 以根语言（英文）的 `index.html`、`guide/*.html`、`boards/*.html` 为基准，逐一断言 `zh/`、`tr/`、`es/`、`it/` 下存在同名路由 |
| 2 | Internal Links & Assets | 剥离 `<script>`/`<style>`/注释后，校验所有站内 `<a href>` 指向可解析的 HTML，所有 `<img src>` 指向 `dist` 内真实文件 |
| 3 | Cross-Locale Leakage Audit | 在非英文页面的 `<main>`/`<aside>`/`<header>` 中排除语言切换器类名后，检查指向 `/guide`、`/boards` 的链接必须带当前语言前缀，且不得指向其他语言 |
| 4 | SEO, Canonical, Hreflang, JSON-LD, Sitemap, Robots, Headers | 断言 `sitemap.xml`、`robots.txt`、`_headers`、`404.html` 存在；每页非空 `<title>` 与 `meta description`；`canonical` 为绝对 https 且无 `.html`、无多余 `//`；恰好 6 条 `hreflang`（`en, zh-CN, tr, es, it, x-default`）；5 个首页均有可解析的 `application/ld+json`；可见文本中不得残留未渲染的 `{{ }}` 插值 |
| 5 | Live HTTP Preview Check | 启动本地 preview，请求 18 条路由（5 个首页、5 个文档页、5 个 `/boards/88f7` 页面、`sitemap.xml`、`robots.txt`、以及一条应返回 404 的路径），校验状态码与 `<html lang>` 是否与预期一致（`en-US`/`zh-CN`/`tr-TR`/`es-ES`/`it-IT`） |
| 6 | Dual-Theme & Time-Adaptive Switcher Audit | 检查 `custom.css` 中深色背景 hex（`0f0f13` 等）不得泄漏到 `.dark` 作用域之外；5 个语义变量必须存在；默认 VitePress 主题切换器必须被隐藏；每个 HTML 页面都含内联主题脚本的四要素（`omen-theme-mode`、`getHours()`、`classList.toggle('dark')`、`vitepress-theme-appearance`）；5 个首页均渲染 `omen-theme-switcher` 与移动端 `omen-theme-switcher__seg` |
| 7 | UI/UX Hygiene | 全站 HTML 与 `docs/.vitepress/theme` 源码不得包含缺字形字符 `U+2315`（`⌕`）与 `U+29C9`（`⧉`）；主板反馈链接标题不得出现通用 `all` 筛选值（`request%3A%20all`） |

---

## 5. 日常维护手册（SOP）

### 5.1 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm install` | 安装依赖（`vitepress`、`wrangler`） |
| `npm run dev` | 启动本地开发服务器（`vitepress dev docs`） |
| `npm run build` | 构建静态站点到 `docs/.vitepress/dist`（`vitepress build docs`） |
| `npm run preview` | 本地预览已构建产物（`vitepress preview docs`） |
| `npm run verify` | 执行 `scripts/verify-site.mjs` 的 7 项巡检（**需先 `npm run build`**） |
| `npm run deploy` | 构建并部署到 Cloudflare（`vitepress build docs && wrangler deploy`） |

> 本仓库目前**没有**独立的同步/转换脚本（`scripts/` 下仅 `verify-site.mjs`）；上游数据同步与图片压缩为一次性手工操作，流程见下。

### 5.2 同步上游数据与版本更新

1. **主板支持数据 `docs/.vitepress/data/boards.json`**
   - 从上游 `omen-space` 仓库的板卡数据源同步覆盖该文件，保留顶层结构 `models` / `verified_boards` / `wmaa_abort_prone_boards`。
   - 每条 `models` 记录至少需要 `product_id`、`model_name`、`model_year`、`family`（`boardPaths.ts` 与 `config.mts` 的 `BoardMeta` 依赖这些字段）。
   - 覆盖后路由数量会自动跟随唯一 `product_id` 数量变化，**无需**手工新增页面；构建后请用巡检项 1、2 确认 5 语言主板页齐全。
2. **Release 版本号**
   - 版本号硬编码在各语言 `themeConfig.nav` 的 `v2.8.2` 条目中，位置为 `docs/.vitepress/config.mts`（共 6 处：根 `themeConfig.nav` 与 `locales.root/zh/tr/es/it` 的 `themeConfig.nav`）。
   - 链接统一指向 `RELEASE = https://github.com/omenspace/omen-space/releases/latest`，通常只需改文案中的版本号。
3. **文档正文**
   - 英文源：`docs/guide/*.md`；译文：`docs/{zh,tr,es,it}/guide/*.md`（各 10 篇，文件名与英文保持一致）。
4. **截图与图片资源**
   - 原图与压缩图均放在 `docs/public/images/`，命名约定为 `xxx.png`（原图）+ `xxx.webp`（站内实际引用）。
   - 新增截图时：同时提供 `.webp`，并在 `docs/.vitepress/theme/components/Gallery.vue` 的图片数组中补充 `src` 与显式 `width`/`height`（防止 CLS）。
   - 导航 Logo 为 `docs/public/images/omenspace-64.webp`，在 `config.mts` 的 `themeConfig.logo` 中引用。
5. **新增/删除路由后**
   - 若新增文档页：需同步更新 `config.mts` 中对应语言的 `sidebar`（`guideSidebarEn/Zh/Tr/Es/It`），并补齐 5 种语言的同名文件。
   - 完成后依次执行 `npm run build` → `npm run verify` → `npm run deploy`。

### 5.3 多语言文档修改注意事项

- **文件名必须 5 语言严格对等**：英文新增 `docs/guide/foo.md` 时，必须同时新增 `docs/zh/guide/foo.md`、`docs/tr/guide/foo.md`、`docs/es/guide/foo.md`、`docs/it/guide/foo.md`，否则巡检项 1（5-Locale Route Parity）失败。
- **站内链接必须带当前语言前缀**：在 `zh` 文档中写 `/zh/guide/xxx`，不要写 `/guide/xxx` 或 `/tr/guide/xxx`，否则巡检项 3（跨语言泄漏）失败；语言切换器区域除外。
- **链接与图片不得指向不存在的目标**：`cleanUrls` 下链接写 `/zh/guide/install`（不带 `.html`），图片写 `/images/xxx.webp` 且文件必须在 `docs/public/images/` 中，否则巡检项 2 失败。
- **保留 Frontmatter 与标题**：每页需有非空 `title` 与 `description`（或由 `transformPageData()` 为主板页生成），否则巡检项 4 失败；`boards/[id].md` 请勿写死标题，交由 `boards.json` 驱动。
- **避免裸 `{{ }}`**：正文中若要展示 Vue 插值语法，请放入代码块或 `<pre>`/`<code>` 中，否则巡检项 4 会判定为未渲染插值泄漏。
- **不要引入缺字形符号**：搜索/复制类图标请用内联 SVG，不要使用 `⌕`（U+2315）、`⧉`（U+29C9）。
- **暗色值只能写在 `.dark` 作用域内**：新增样式变量时复用 `custom.css` 中已有的 `--omen-*` 语义变量，不要把深色背景 hex 写进浅色规则，否则巡检项 6 失败。
- **主板反馈链接**：筛选项不得拼接成通用 `all` 值进 Issue 标题（巡检项 7）。

### 5.4 维护红线

- **严禁**在本仓库（含 `wrangler.jsonc`、`config.mts`、`docs/` 任意文件、README、提交信息）写入任何 API Token、Cloudflare API Key、账号 ID、邮箱密码等密钥；部署凭证仅通过本地环境变量 / `wrangler login` 提供。
- **严禁**把站点代码、翻译文案、SEO 配置或静态资源提交到上游 `omen-space` 仓库，避免污染上游 PR 分支；上游的代码改动同样应回到 `omen-space` 仓库提交。
- 修改 `docs/public/_headers` 缓存策略时需谨慎：仅对带哈希的 `/assets/*` 与不变的 `/images/*` 使用 `immutable`，不要给 HTML 加强缓存。
- 每次发布前必须通过 `npm run build && npm run verify` 全部 7 项检查后再执行 `npm run deploy`。
