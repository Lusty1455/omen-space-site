---
title: Installazione
---

# Installazione

OMEN Space offre un installer da una riga per le versioni stabile e canary, oltre a istruzioni di build manuale per Ubuntu/Debian, Fedora, Arch Linux e openSUSE, un `PKGBUILD` di Arch Linux e flake NixOS.

L'installer rileva automaticamente la distribuzione, installa le dipendenze di build, compila il workspace Rust e registra i driver del kernel DKMS `hp-wmi` e `hp-omen-extra` (con firma automatica MOK per Secure Boot).

## Stabile

Consigliato per la maggior parte degli utenti. Installa l'ultima versione etichettata:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable
```

## Canary

Segue direttamente gli ultimi commit del branch `main`. Aspettati aggiornamenti più rapidi e modifiche occasionalmente meno testate:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --canary
```

## Build manuale

Per Ubuntu/Debian, Fedora, Arch e openSUSE. Assicurati che il tuo utente disponga di `git`, di un toolchain Rust stabile (`rustup` con `clippy` e `rustfmt`) e delle dipendenze di build richieste, poi esegui:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
sudo ./setup.sh install
```

Le dipendenze di build comuni includono `libgtk-4-dev`, `libadwaita-1-dev`, `libdbus-1-dev`, `libudev-dev`, `libhidapi-dev`, `pkg-config` e gli header del kernel Linux per la build del driver DKMS. I nomi dei pacchetti variano in base alla distribuzione.

## Arch Linux (PKGBUILD)

Compila e installa il pacchetto localmente con `makepkg`:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
makepkg -si
```

## NixOS (Flakes)

Installa in modo dichiarativo dal flake upstream:

```bash
nix profile install github:omenspace/omen-space
```

Puoi anche aggiungere il flake come input nella configurazione di NixOS. I flake devono essere abilitati.

## Aggiornamento e disinstallazione

Da un checkout esistente, ricompila e reinstalla, oppure rimuovi tutto in modo pulito:

```bash
sudo ./setup.sh update      # Scarica le ultime modifiche, ricompila e reinstalla
sudo ./setup.sh uninstall   # Rimuove daemon, interfaccia e moduli DKMS in modo pulito
```

Per cambiare canale di rilascio, esegui di nuovo l'installer da una riga con `--stable` o `--canary`. Dopo l'installazione, controlla il servizio e la telemetria con:

```bash
systemctl status omen-space-daemon
omen-cli system info
```
