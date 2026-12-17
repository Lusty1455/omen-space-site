# OMEN Space 官网与在线文档站

🌐 [English](../README.md) · **简体中文** · [Türkçe](./README.tr.md) · [Español](./README.es.md) · [Italiano](./README.it.md)

本仓库是 [OMEN Space](https://github.com/omenspace/omen-space) 的**独立官网与在线文档站**，线上地址：<https://omenspace.github.gv.uy>。

它刻意与上游 `omen-space` 仓库保持独立：静态站点资源、SEO 配置与翻译文案不进入上游主仓库，任何应用 / 驱动 / GUI / CLI / 硬件相关的代码改动请回到上游仓库提交。

## 主要特性

- **五语言完整对等**：简体中文、English、Türkçe、Español、Italiano 五个语言版本页面结构与导航完全对齐。
- **主板支持查询器**：按机型与主板型号实时筛选已验证兼容列表，直接读取上游 `boards.json` 数据。
- **多渠道安装标签页**：一键切换 AUR、Debian 包、源码编译等安装方式，命令可直接复制。
- **时间自适应主题**：根据访问时间自动切换浅色 / 深色主题，并在首屏渲染前完成注入，避免闪屏。

## 技术栈

| 组件 | 说明 |
| --- | --- |
| 文档框架 | VitePress（`cleanUrls: true`，输出无 `.html` 后缀的静态页面） |
| 前端组件 | Vue 3 单文件组件，经 `docs/.vitepress/theme/index.ts` 全局注册 |
| 部署平台 | Cloudflare Workers Static Assets（配置见 `wrangler.jsonc`） |
| 缓存策略 | `docs/public/_headers` 对 `/assets/*` 与 `/images/*` 启用一年不可变缓存 |

## 本地开发

```bash
npm install      # 安装依赖
npm run dev      # 启动本地开发服务器
npm run build    # 构建生产产物到 docs/.vitepress/dist
npm run preview  # 本地预览构建产物
npm run verify   # 运行 7 项站点自动化校验
npm run sync     # 同步上游主板数据与版本信息
```

## 参与贡献与维护

- 参与贡献（目录约定、文档规范、提交前检查）：[CONTRIBUTING.md](../CONTRIBUTING.md)
- 维护指南（常用命令、部署缓存、上游同步、发布流程）：[MAINTAINING.md](../MAINTAINING.md)
