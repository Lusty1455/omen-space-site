---
title: Documentation Overview
---

# Documentation Overview

Welcome to the **OMEN Space** documentation. OMEN Space is a native Linux hardware control center for HP OMEN, Victus, and Transcend laptops, built with Rust, GTK4, and Libadwaita.

## Getting Started

- [Installation](/guide/install) — One-line installer for stable and canary releases, manual builds, Arch `PKGBUILD`, and NixOS flakes.

## Documentation

- [Architecture](/guide/architecture) — How OMEN Space interacts with HP/Intel/AMD/NVIDIA hardware, its D-Bus boundaries, and the workspace layout.
- [Backend Daemon](/guide/backend) — The privileged `omen-space-daemon` service, its modules, and its security boundaries.
- [Kernel Driver](/guide/driver) — The `hp-wmi` and `hp-omen-extra` DKMS modules, sysfs interfaces, and Secure Boot notes.
- [GUI](/guide/gui) — The GTK4 + Libadwaita desktop app, its navigation layout, scaling, and localization.
- [CLI](/guide/cli) — The unprivileged `omen-cli` terminal interface and interactive dashboard.
- [Tray](/guide/tray) — The lightweight `omen-tray` StatusNotifierItem applet and the Quick HUD hotkey.
- [Macro Keys](/guide/macro-keys) — Experimental P1–P6 hardware macro key programming and supported models.
- [Contributing](/guide/CONTRIBUTING) — Development environment, architectural rules, and pull request guidelines.
