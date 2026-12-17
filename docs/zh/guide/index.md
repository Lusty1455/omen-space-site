---
title: 文档总览
---

# 文档总览

欢迎查阅 **OMEN Space** 文档。OMEN Space 是一款面向 HP OMEN、Victus 与 Transcend 笔记本的原生 Linux 硬件控制中心，基于 Rust、GTK4 与 Libadwaita 构建。

## 入门

- [安装](/zh/guide/install) — 稳定版与金丝雀版一键安装脚本、手动构建、Arch `PKGBUILD` 以及 NixOS flakes。

## 文档

- [架构总览](/zh/guide/architecture) — OMEN Space 如何与 HP/Intel/AMD/NVIDIA 硬件交互、D-Bus 边界以及工作区布局。
- [后端守护进程](/zh/guide/backend) — 特权服务 `omen-space-daemon` 的模块与安全边界。
- [内核驱动](/zh/guide/driver) — `hp-wmi` 与 `hp-omen-extra` DKMS 模块、sysfs 接口及 Secure Boot 说明。
- [图形界面](/zh/guide/gui) — GTK4 + Libadwaita 桌面应用、导航布局、缩放与本地化。
- [命令行](/zh/guide/cli) — 非特权 `omen-cli` 终端接口与交互式仪表盘。
- [系统托盘](/zh/guide/tray) — 轻量级 `omen-tray` StatusNotifierItem 小程序与快捷 HUD 热键。
- [宏按键](/zh/guide/macro-keys) — 实验性 P1–P6 硬件宏按键编程与支持机型。
- [参与贡献](/zh/guide/CONTRIBUTING) — 开发环境、架构规则与拉取请求指南。
