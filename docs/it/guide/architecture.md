# Mappa dell'architettura di OMEN Space

Questo documento descrive come **OMEN Space** interagisce con l'hardware HP/Intel/AMD/NVIDIA, i confini della comunicazione inter-processo e la struttura del workspace.

## 1. Architettura di alto livello

OMEN Space segue un'**architettura client-server a privilegi separati** su **D-Bus** di Linux:

```mermaid
flowchart TD
    subgraph Kernel["Hardware & Kernel"]
        K["Linux Kernel (hwmon / powercap / DRM)"]
        ACPI["hp-wmi & hp-omen-extra (DKMS)"]
        MSR["MSR / RAPL / Ryzen SMU / NVML"]
        HID["USB HID / LampArray Controllers"]
    end

    subgraph Root["Privileged Service (root)"]
        Daemon["omen-space-daemon (systemd / OpenRC)"]
    end

    subgraph User["Unprivileged User Session"]
        GUI["omen-gui (GTK4 + Libadwaita)"]
        CLI["omen-cli"]
        Tray["omen-tray (SNI / Hotkey Owner)"]
        Overlay["omen-overlay (Quick HUD)"]
    end

    Daemon <-->|"sysfs / ioctl"| K
    Daemon <-->|"WMI / hwmon / 0x2B / MUX"| ACPI
    Daemon <-->|"PL1/PL2 / UV / GPU Power"| MSR
    Daemon <-->|"hidraw / HID"| HID

    GUI <-->|"D-Bus (org.hp.omen.*)"| Daemon
    CLI <-->|"D-Bus (org.hp.omen.*)"| Daemon
    Tray <-->|"D-Bus (org.hp.omen.*)"| Daemon
    Overlay <-->|"D-Bus (org.hp.omen.*)"| Daemon
```

### Perché separare i privilegi?
La manipolazione diretta dell'hardware (target delle ventole, scritture WMI/EC, limiti MSR/RAPL, modalità di carica firmware della batteria, pacchetti di illuminazione HID) richiede `root`. Isolare le scritture hardware dentro `omen-space-daemon` ed esporre un'API D-Bus validata mantiene tutti i client desktop completamente non privilegiati.

---

## 2. Crate e directory del workspace

| Crate / Percorso | Ruolo |
| :--- | :--- |
| **`src/omen-space-daemon/`** | Daemon hardware root (`tokio` + `zbus`) che gestisce profili termici, curve ventole indipendenti CPU/GPU, limiti di carica batteria WMI `0x2B` / nativi, Intel RAPL/MSR e Ryzen SMU, topologia GPU MUX/PRIME (telemetria sysfs passiva compatibile con `D3cold`), RGB USB HID, Network Booster (`org.hp.omen.Network`), backup impostazioni (`org.hp.omen.Settings`) e hotkey evdev. |
| **`src/omen-gui/`** | App desktop GTK4 + Libadwaita (6 schede hardware principali tra cui il Monitor di sistema segmentato **Hardware \| Network** e l'hub Impostazioni unificato con **Generale \| Aggiornamenti \| Diagnostica**, renderer sicuro `GSK_RENDERER=gl` per dGPU ibrida, ridimensionamento UI, localizzazione EN/TR/ES/ZH/IT). |
| **`src/omen-overlay/`** | HUD rapido leggero per Wayland/X11 (`Shift+F2` predefinito, configurabile) con `GSK_RENDERER=gl` predefinito per dGPU ibrida, per cambi istantanei di profilo/ventole e telemetria in tempo reale. |
| **`src/omen-tray/`** | Applet della barra di sistema StatusNotifierItem che gestisce la gestione in background dei segnali hotkey (`MacroKeyPressed`) e i rapidi interruttori GPU MUX con controllo hardware. |
| **`src/omen-cli/`** | CLI scriptabile e TUI interattiva (`omen-cli system info`, `omen-cli system network`, `omen-cli power set-mux`, `omen-cli game-run`, `omen-cli overlay toggle`). |
| **`src/omen-types/`** | Tipi di telemetria condivisi, parsing delle specifiche degli hotkey e utilità non bloccanti per socket Unix/ambiente display. |
| **`driver/`** | Moduli kernel C DKMS personalizzati (`hp-wmi` e `hp-omen-extra`) con rilevamento Clang/LLVM e supporto alla firma MOK per Secure Boot. |
| **`data/`** | Unità di servizio `systemd` e `OpenRC`, policy D-Bus (`org.hp.omen.conf`), configurazione sysusers, regole udev (`99-omen-space.rules`) e launcher `.desktop`. |
