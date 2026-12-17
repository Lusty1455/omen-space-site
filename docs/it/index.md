---
layout: home
title: OMEN Space
titleTemplate: Centro di controllo hardware nativo per Linux per HP OMEN e Victus
description: Alternativa Linux a OMEN Gaming Hub per portatili HP OMEN, Victus e Transcend — controllo ventole, switch MUX, illuminazione RGB, undervolt e cura della batteria con Rust + GTK4, daemon da ~3 MB e zero Electron.

hero:
  name: OMEN Space
  text: Centro di controllo hardware nativo per Linux
  tagline: L'alternativa nativa in Rust + GTK4 a OMEN Gaming Hub di Windows. Un daemon da ~3 MB, zero Electron e controllo completo dell'hardware OMEN, Victus e Transcend su D-Bus.
  image:
    src: /images/omenspace.png
    alt: Logo di OMEN Space
  actions:
    - theme: brand
      text: Inizia
      link: /it/guide/install
    - theme: alt
      text: Vedi su GitHub
      link: https://github.com/omenspace/omen-space
    - theme: alt
      text: Esplora i modelli
      link: /it/#boards
---

<div class="trust-strip" role="list" aria-label="Punti salienti del progetto">
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">⚖️</span><span>Licenza GPL-3.0</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">💻</span><span>108 modelli / 95 schede madri verificate</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">🦀</span><span>Daemon Rust da ~3 MB</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">📦</span><span>Arch / Fedora / Ubuntu / NixOS</span></div>
</div>

<p class="hero-disclaimer">OMEN Space è un progetto open-source indipendente (GPL-3.0) e non è affiliato né approvato da HP Inc.</p>

## Galleria di schermate {#gallery}

Un centro di controllo desktop nativo in GTK4 + Libadwaita che non intralcia. Sfoglia le viste di prestazioni, monitoraggio, cura della batteria, commutazione MUX, RGB Studio, profili, impostazioni, HUD di controllo rapido e CLI interattiva.

<Gallery />

## Schede madri verificate {#boards}

OMEN Space mappa gli ID scheda madre HP alle capacità hardware in un database verificato dalla community. Cerca per ID scheda madre (ad esempio `88F7` o `8BC2`) o nome modello, filtra per famiglia di prodotto e scopri a colpo d'occhio quali funzionalità sono supportate.

<BoardChecker />

## Installazione {#install}

Scegli il canale di rilascio o il metodo di pacchettizzazione e copia il comando. L'installer da una riga rileva automaticamente la distribuzione, installa le dipendenze di build, compila il workspace e registra i moduli del kernel DKMS `hp-wmi` e `hp-omen-extra`. Per build manuali, aggiornamenti e disinstallazione, consulta la [guida completa all'installazione](/it/guide/install).

<InstallTabs />

## Funzionalità {#features}

<div class="home-features-grid">
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">❄️</div>
    <h3>Prestazioni e raffreddamento</h3>
    <p>Profili Eco, Balanced e Performance con curve ventole CPU/GPU personalizzate e pulizia della polvere.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🔋</div>
    <h3>Alimentazione e batteria</h3>
    <p>Limitatore di carica, limiti RAPL PL1/PL2, TCC Offset, undervolt e GPU Dynamic Boost.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🎮</div>
    <h3>Selettore grafico</h3>
    <p>Modalità MUX Hybrid, Discrete, Advanced Optimus e Integrated convalidati dall'hardware.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🌈</div>
    <h3>RGB Studio</h3>
    <p>RGB a 4 zone, lightbar e per tasto con preimpostazioni, layout e animazioni.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">📊</div>
    <h3>Monitor di sistema</h3>
    <p>Grafici live, salute della batteria, metadati firmware, acceleratore di rete e HUD di controllo rapido.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🛡️</div>
    <h3>Sicurezza nativa</h3>
    <p>Blocchi privacy, autorizzazione Polkit, cronologia modifiche e daemon nativo Rust GTK4.</p>
  </article>
</div>
