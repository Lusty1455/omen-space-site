---
layout: home
title: OMEN Space
titleTemplate: HP OMEN / Victus 原生 Linux 硬件控制中心
description: 面向 HP OMEN / Victus 的 OMEN Gaming Hub Linux alternative：原生 Rust + GTK4 实现风扇控制（fan control）、MUX switch、RGB 灯效、降压与电池养护，约 3 MB 守护进程，零 Electron。

hero:
  name: OMEN Space
  text: 原生 Linux 硬件控制中心
  tagline: Windows OMEN Gaming Hub 的原生 Rust + GTK4 替代方案。约 3 MB 守护进程，零 Electron，通过 D-Bus 全面掌控 HP OMEN、Victus 与 Transcend 硬件。
  image:
    src: /images/omenspace.png
    alt: OMEN Space 标志
  actions:
    - theme: brand
      text: 开始使用
      link: /zh/guide/install
    - theme: alt
      text: 在 GitHub 查看
      link: https://github.com/omenspace/omen-space
    - theme: alt
      text: 查看支持机型
      link: /zh/#boards
---

<div class="trust-strip" role="list" aria-label="项目亮点">
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">⚖️</span><span>GPL-3.0 开源协议</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">💻</span><span>108 款机型 / 95 块已验证主板</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">🦀</span><span>约 3 MB Rust 守护进程</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">📦</span><span>Arch / Fedora / Ubuntu / NixOS</span></div>
</div>

<p class="hero-disclaimer">OMEN Space 是独立的开源项目（GPL-3.0），与 HP Inc. 无任何隶属或官方背书关系。</p>

## 界面预览 {#gallery}

原生 GTK4 + Libadwaita 桌面控制中心，轻量且不打扰。点击标签查看性能调节、系统监控、功耗与电池、MUX 切换、RGB 灯效工作室、配置管理、设置中心、快捷控制浮窗与交互式命令行。

<Gallery />

## 支持的机型 {#boards}

OMEN Space 通过社区验证的硬件数据库，将 HP 主板 ID 映射到具体硬件能力。支持按主板 ID（例如 `88F7`、`8BC2`）或型号名称即时搜索，并按产品系列筛选，一目了然查看支持的功能。

<BoardChecker />

## 安装 {#install}

选择发布通道或打包方式并复制命令。一键安装脚本会自动检测发行版、安装构建依赖、编译工作区并注册 `hp-wmi` 与 `hp-omen-extra` DKMS 内核驱动。手动构建、更新与卸载请参阅[完整安装指南](/zh/guide/install)。

<InstallTabs />

## 功能 {#features}

<div class="home-features-grid">
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">❄️</div>
    <h3>性能与散热</h3>
    <p>温控模式、CPU/GPU 自定义风扇曲线与除尘模式。</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🔋</div>
    <h3>功耗与电池</h3>
    <p>充电限制、PL1/PL2 功耗墙、降压与 GPU 动态加速。</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🎮</div>
    <h3>显卡切换</h3>
    <p>混合、独显直连、Advanced Optimus 与核显。</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🌈</div>
    <h3>RGB 灯效</h3>
    <p>支持 4 分区、灯条与单键 RGB，含预设与动画。</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">📊</div>
    <h3>系统监控</h3>
    <p>实时图表、电池健康、固件信息、网络加速与快捷浮窗。</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🛡️</div>
    <h3>安全与原生</h3>
    <p>隐私锁定、分级授权、变更历史与原生 Rust+GTK4。</p>
  </article>
</div>
