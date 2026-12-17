---
title: Panoramica della documentazione
---

# Panoramica della documentazione

Benvenuto nella documentazione di **OMEN Space**. OMEN Space è un centro di controllo hardware nativo per Linux per portatili HP OMEN, Victus e Transcend, realizzato con Rust, GTK4 e Libadwaita.

## Per iniziare

- [Installazione](/it/guide/install) — Installer da una riga per versioni stabile e canary, build manuale, `PKGBUILD` di Arch e flake NixOS.

## Documentazione

- [Architettura](/it/guide/architecture) — Come OMEN Space interagisce con l'hardware HP/Intel/AMD/NVIDIA, i confini D-Bus e la struttura del workspace.
- [Daemon backend](/it/guide/backend) — Il servizio privilegiato `omen-space-daemon`, i suoi moduli e i suoi confini di sicurezza.
- [Driver del kernel](/it/guide/driver) — I moduli DKMS `hp-wmi` e `hp-omen-extra`, le interfacce sysfs e le note su Secure Boot.
- [Interfaccia grafica](/it/guide/gui) — L'app desktop GTK4 + Libadwaita, la navigazione, il ridimensionamento e la localizzazione.
- [Riga di comando](/it/guide/cli) — L'interfaccia terminale non privilegiata `omen-cli` e la dashboard interattiva.
- [Area di notifica](/it/guide/tray) — Il leggero applet `omen-tray` StatusNotifierItem e la scorciatoia dell'HUD rapido.
- [Tasti macro](/it/guide/macro-keys) — Programmazione sperimentale dei tasti macro hardware P1–P6 e modelli supportati.
- [Contribuire](/it/guide/CONTRIBUTING) — Ambiente di sviluppo, regole architetturali e linee guida per le pull request.
