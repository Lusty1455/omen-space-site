---
layout: home
title: OMEN Space
titleTemplate: Linux Control Center for HP OMEN & Victus
description: OMEN Gaming Hub Linux alternative for HP OMEN & Victus laptops — native Rust + GTK4 fan control, MUX switch, RGB lighting, undervolt and battery care in a ~3 MB daemon with zero Electron.

hero:
  name: OMEN Space
  text: Native Linux Hardware Control Center
  tagline: The native Rust + GTK4 alternative to Windows OMEN Gaming Hub. A ~3 MB daemon, zero Electron, with full OMEN, Victus & Transcend hardware control over D-Bus.
  image:
    src: /images/omenspace.png
    alt: OMEN Space logo
  actions:
    - theme: brand
      text: Get Started
      link: /guide/install
    - theme: alt
      text: View on GitHub
      link: https://github.com/omenspace/omen-space
    - theme: alt
      text: Browse Boards
      link: /#boards
---

<div class="trust-strip" role="list" aria-label="Project highlights">
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">⚖️</span><span>GPL-3.0 Open Source</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">💻</span><span>108 Models / 95 Verified Boards</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">🦀</span><span>~3 MB Rust Daemon</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">📦</span><span>Arch / Fedora / Ubuntu / NixOS</span></div>
</div>

<p class="hero-disclaimer">OMEN Space is an independent open-source project (GPL-3.0) and is not affiliated with or endorsed by HP Inc.</p>

## Screenshot Gallery {#gallery}

A native GTK4 + Libadwaita desktop control center that stays out of your way. Click through the views to see performance tuning, monitoring, battery care, MUX switching, RGB Studio, profiles, settings, the Quick Control HUD and the interactive CLI.

<Gallery />

## Verified Boards {#boards}

OMEN Space maps HP board IDs to hardware capabilities in a community-verified database. Search by board ID (for example `88F7` or `8BC2`) or model name, filter by product family, and see which features are supported at a glance.

<BoardChecker />

## Installation {#install}

Pick your release channel or packaging method and copy the command. The one-line installer automatically detects your distribution, installs build dependencies, compiles the workspace and registers the `hp-wmi` & `hp-omen-extra` DKMS kernel modules. For manual builds, updates and uninstalls, see the [full installation guide](/guide/install).

<InstallTabs />

## Features {#features}

<div class="home-features-grid">
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">❄️</div>
    <h3>Performance &amp; Cooling</h3>
    <p>Eco, Balanced and Performance profiles with custom CPU/GPU fan curves and dust cleaning.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🔋</div>
    <h3>Power &amp; Battery</h3>
    <p>Charge limiter, RAPL PL1/PL2 limits, TCC offset, undervolting and GPU Dynamic Boost.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🎮</div>
    <h3>Graphics Switcher</h3>
    <p>Hardware-gated Hybrid, Discrete, Advanced Optimus and Integrated MUX modes.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🌈</div>
    <h3>RGB Studio</h3>
    <p>4-zone, lightbar and per-key RGB with presets, layouts and animations.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">📊</div>
    <h3>System Monitor</h3>
    <p>Live charts, battery health, firmware metadata, network booster and Quick Control HUD.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🛡️</div>
    <h3>Native Security</h3>
    <p>Privacy locks, Polkit authorization, change history and a native Rust GTK4 daemon.</p>
  </article>
</div>
