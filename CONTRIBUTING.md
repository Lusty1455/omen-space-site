# 参与贡献

感谢你愿意改进 OMEN Space 官网与在线文档站！

> **提交前请注意仓库边界**：本仓库只负责官网与文档站。应用本体、驱动、GUI、CLI 与硬件支持相关的代码改动，请提交到上游仓库 [omenspace/omen-space](https://github.com/omenspace/omen-space)，不要在本仓库提 PR。

## 目录速览

| 路径 | 说明 |
| --- | --- |
| `docs/guide/` | 英文文档源文件（10 篇：index / install / architecture / backend / driver / gui / cli / tray / macro-keys / CONTRIBUTING） |
| `docs/{zh,tr,es,it}/guide/` | 其余四个语言版本的文档，目录与文件名必须与 `docs/guide/` 完全一致 |
| `docs/public/images/` | 站点静态图片资源（截图统一使用 WebP 格式） |
| `docs/.vitepress/config.mts` | 站点配置：导航、侧边栏、多语言路由、SEO 与 sitemap |
| `docs/.vitepress/theme/` | 自定义主题与 Vue 3 组件（首页、主板查询器、安装标签页、图片画廊等） |

## 修改与新增文档规范

1. **五语言同步**：新增或修改任何文档时，必须同步更新 `docs/guide/` 与 `docs/{zh,tr,es,it}/guide/` 下的全部 5 个语言版本，保持文件名、标题层级与章节结构一一对应，不允许只改单一语言。
2. **路径与链接规范**：站点启用 `cleanUrls: true`，站内链接不要带 `.html` 后缀；跨语言链接必须带上语言前缀（`/zh/...`、`/tr/...`、`/es/...`、`/it/...`），英文页面使用根路径。禁止出现指向其他语言页面的链接（语言切换器除外）。
3. **标题与描述**：每个页面都必须提供 `title` 与 `description` frontmatter，且描述文案要与该页面语言一致，避免影响 SEO 与搜索结果摘要。
4. **避免原始插值语法**：正文中不要直接书写 `{{ }}`，VitePress 会将其当作 Vue 模板表达式解析并导致构建失败或页面渲染异常；需要展示示例时请使用代码块或 HTML 实体转义。
5. **图片资源规范**：截图统一转为 WebP 并放在 `docs/public/images/`；在 `Gallery.vue` 等组件中引用时必须显式声明 `width` 与 `height` 以避免布局抖动；图标优先使用内联 SVG，避免引入额外字体或位图图标。

## 提交前检查

在本地提交前请至少运行：

```bash
npm run build && npm run verify
```

`npm run verify` 会执行 7 项自动化校验（五语言路由对等、内部链接与资源、跨语言泄漏、SEO 与元数据、实时预览、主题与防闪烁、UI 规范）。任何一项失败都请先修复再提交。
