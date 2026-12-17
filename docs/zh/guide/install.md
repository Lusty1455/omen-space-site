---
title: 安装
---

# 安装

OMEN Space 为稳定版与金丝雀版提供一键安装脚本，同时支持 Ubuntu/Debian、Fedora、Arch Linux 和 openSUSE 的手动构建、Arch Linux `PKGBUILD` 以及 NixOS flakes。

安装脚本会自动检测你的发行版、安装构建依赖、编译 Rust 工作区，并注册 `hp-wmi` 与 `hp-omen-extra` DKMS 内核驱动（支持 Secure Boot MOK 自动签名）。

## 稳定版

推荐大多数用户使用。将安装最新的稳定标签版本：

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable
```

## 金丝雀版

直接跟踪 `main` 分支的最新提交。更新更快，但偶尔会包含测试较少的改动：

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --canary
```

## 手动构建

适用于 Ubuntu/Debian、Fedora、Arch 和 openSUSE。请确保当前用户已安装 `git`、Rust 稳定工具链（通过 `rustup` 安装 `clippy` 与 `rustfmt`）以及所需构建依赖，然后运行：

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
sudo ./setup.sh install
```

常见构建依赖包括 `libgtk-4-dev`、`libadwaita-1-dev`、`libdbus-1-dev`、`libudev-dev`、`libhidapi-dev`、`pkg-config`，以及用于 DKMS 驱动构建的 Linux 内核头文件。不同发行版的包名可能有所差异。

## Arch Linux（PKGBUILD）

使用 `makepkg` 在本地构建并安装软件包：

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
makepkg -si
```

## NixOS（Flakes）

通过上游 flake 以声明式方式安装：

```bash
nix profile install github:omenspace/omen-space
```

你也可以将该 flake 作为输入添加到 NixOS 配置中，但需要先启用 flakes。

## 更新与卸载

在已有仓库中重新构建并安装，或彻底清理所有组件：

```bash
sudo ./setup.sh update      # 拉取最新代码、重新构建并安装
sudo ./setup.sh uninstall   # 干净地移除守护进程、界面与 DKMS 模块
```

如需切换发布通道，请使用 `--stable` 或 `--canary` 重新运行一键安装脚本。安装完成后，可通过以下命令检查服务与遥测信息：

```bash
systemctl status omen-space-daemon
omen-cli system info
```
