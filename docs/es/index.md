---
layout: home
title: OMEN Space
titleTemplate: Centro de control nativo en Linux para HP OMEN y Victus
description: Alternativa en Linux a OMEN Gaming Hub para portátiles HP OMEN, Victus y Transcend — control de ventiladores, MUX, iluminación RGB, undervolt y cuidado de batería con Rust + GTK4, daemon de ~3 MB y cero Electron.

hero:
  name: OMEN Space
  text: Centro de control nativo de hardware para Linux
  tagline: La alternativa nativa en Rust + GTK4 a OMEN Gaming Hub de Windows. Un daemon de ~3 MB, cero Electron y control total del hardware OMEN, Victus y Transcend sobre D-Bus.
  image:
    src: /images/omenspace.png
    alt: Logo de OMEN Space
  actions:
    - theme: brand
      text: Empezar
      link: /es/guide/install
    - theme: alt
      text: Ver en GitHub
      link: https://github.com/omenspace/omen-space
    - theme: alt
      text: Explorar modelos
      link: /es/#boards
---

<div class="trust-strip" role="list" aria-label="Aspectos destacados del proyecto">
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">⚖️</span><span>Licencia GPL-3.0</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">💻</span><span>108 modelos / 95 placas verificadas</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">🦀</span><span>Daemon Rust de ~3 MB</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">📦</span><span>Arch / Fedora / Ubuntu / NixOS</span></div>
</div>

<p class="hero-disclaimer">OMEN Space es un proyecto independiente de código abierto (GPL-3.0) y no está afiliado ni respaldado por HP Inc.</p>

## Galería de capturas {#gallery}

Un centro de control de escritorio nativo en GTK4 + Libadwaita que no estorba. Explora las vistas de rendimiento, monitorización, cuidado de batería, conmutación MUX, RGB Studio, perfiles, ajustes, HUD de control rápido y la CLI interactiva.

<Gallery />

## Placas verificadas {#boards}

OMEN Space asigna los ID de placa de HP a las capacidades de hardware en una base de datos verificada por la comunidad. Busca por ID de placa (por ejemplo `88F7` o `8BC2`) o nombre de modelo, filtra por familia de producto y consulta de un vistazo qué funciones son compatibles.

<BoardChecker />

## Instalación {#install}

Elige tu canal de versión o método de empaquetado y copia el comando. El instalador de una línea detecta tu distribución, instala las dependencias de compilación, compila el espacio de trabajo y registra los módulos del kernel DKMS `hp-wmi` y `hp-omen-extra`. Para compilaciones manuales, actualizaciones y desinstalación, consulta la [guía de instalación completa](/es/guide/install).

<InstallTabs />

## Funciones {#features}

<div class="home-features-grid">
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">❄️</div>
    <h3>Rendimiento y refrigeración</h3>
    <p>Perfiles Eco, Balanced y Performance con curvas de ventilador CPU/GPU personalizadas y limpieza de polvo.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🔋</div>
    <h3>Energía y batería</h3>
    <p>Limitador de carga, límites RAPL PL1/PL2, TCC Offset, undervolt y GPU Dynamic Boost.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🎮</div>
    <h3>Selector de gráficos</h3>
    <p>Modos MUX Hybrid, Discrete, Advanced Optimus e Integrated validados por hardware.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🌈</div>
    <h3>RGB Studio</h3>
    <p>RGB de 4 zonas, barra de luz y por tecla con preajustes, diseños y animaciones.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">📊</div>
    <h3>Monitor del sistema</h3>
    <p>Gráficos en vivo, salud de la batería, metadatos de firmware, acelerador de red y HUD de control rápido.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🛡️</div>
    <h3>Seguridad nativa</h3>
    <p>Bloqueos de privacidad, autorización Polkit, historial de cambios y daemon nativo Rust GTK4.</p>
  </article>
</div>
