---
title: Installation
---

# Installation

OMEN Space ships a one-line installer for stable and canary releases, plus manual build instructions for Ubuntu/Debian, Fedora, Arch Linux and openSUSE, an Arch Linux `PKGBUILD`, and NixOS flakes.

The installer automatically detects your distribution, installs build dependencies, compiles the Rust workspace, and registers the `hp-wmi` & `hp-omen-extra` DKMS kernel drivers (with Secure Boot MOK auto-signing).

## Stable

Recommended for most users. This installs the latest tagged release:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable
```

## Canary

Tracks the latest commits directly from `main`. Expect faster updates and occasionally less-tested changes:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --canary
```

## Manual Build

For Ubuntu/Debian, Fedora, Arch and openSUSE. Make sure your user has `git`, a Rust stable toolchain (`rustup` with `clippy` and `rustfmt`), and the required build dependencies installed, then run:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
sudo ./setup.sh install
```

Common build dependencies include `libgtk-4-dev`, `libadwaita-1-dev`, `libdbus-1-dev`, `libudev-dev`, `libhidapi-dev`, `pkg-config`, and Linux kernel headers for the DKMS driver build. Package names vary by distribution.

## Arch Linux (PKGBUILD)

Build and install the package locally with `makepkg`:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
makepkg -si
```

## NixOS (Flakes)

Install declaratively from the upstream flake:

```bash
nix profile install github:omenspace/omen-space
```

You can also add the flake as an input to your NixOS configuration. Flakes must be enabled.

## Update & Uninstall

From an existing checkout, rebuild and reinstall, or remove everything cleanly:

```bash
sudo ./setup.sh update      # Pull latest changes, rebuild, and reinstall
sudo ./setup.sh uninstall   # Remove daemon, UI, and DKMS modules cleanly
```

To switch release channels, re-run the one-line installer with `--stable` or `--canary`. After installation, check the service and telemetry with:

```bash
systemctl status omen-space-daemon
omen-cli system info
```
