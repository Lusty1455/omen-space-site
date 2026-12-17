---
title: Arquitectura
---

# Mapa de arquitectura de OMEN Space

Este documento describe cómo **OMEN Space** interactúa con el hardware HP/Intel/AMD/NVIDIA, sus límites de comunicación entre procesos y la estructura del espacio de trabajo.

## 1. Arquitectura de alto nivel

OMEN Space sigue una **arquitectura cliente-servidor con privilegios divididos** sobre **D-Bus** del sistema Linux:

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

### ¿Por qué dividir los privilegios?
La manipulación directa del hardware (objetivos de ventilador, escrituras WMI/EC, límites MSR/RAPL, modos de carga de batería del firmware, paquetes de iluminación HID) requiere `root`. Aislar las escrituras de hardware dentro de `omen-space-daemon` y exponer una API D-Bus validada mantiene a todos los clientes de escritorio completamente sin privilegios.

---

## 2. Crates y directorios del espacio de trabajo

| Crate / Ruta | Función |
| :--- | :--- |
| **`src/omen-space-daemon/`** | Daemon de hardware raíz (`tokio` + `zbus`) que gestiona perfiles térmicos, curvas de ventilador independientes de CPU/GPU, límites de carga WMI `0x2B` / nativos de batería, Intel RAPL/MSR y Ryzen SMU, topología GPU MUX/PRIME (telemetría sysfs pasiva segura para `D3cold`), RGB USB HID, Network Booster (`org.hp.omen.Network`), copia de seguridad de ajustes (`org.hp.omen.Settings`) y atajos evdev. |
| **`src/omen-gui/`** | Aplicación de escritorio GTK4 + Libadwaita (6 pestañas principales de hardware, incluido el Monitor del sistema segmentado **Hardware \| Network** + Centro de ajustes unificado con **General \| Updates \| Diagnostics**, renderizador seguro `GSK_RENDERER=gl` para dGPU híbrida, escalado de interfaz, localización EN/TR/ES/ZH/IT). |
| **`src/omen-overlay/`** | HUD rápido ligero para Wayland/X11 (`Shift+F2` por defecto, configurable) con `GSK_RENDERER=gl` predeterminado en dGPU híbrida para cambiar al instante de perfil/ventilador y ver telemetría en vivo. |
| **`src/omen-tray/`** | Applet de bandeja StatusNotifierItem que gestiona el manejo en segundo plano de señales de atajos (`MacroKeyPressed`) y los cambios rápidos de GPU MUX condicionados por hardware. |
| **`src/omen-cli/`** | CLI automatizable y TUI interactiva (`omen-cli system info`, `omen-cli system network`, `omen-cli power set-mux`, `omen-cli game-run`, `omen-cli overlay toggle`). |
| **`src/omen-types/`** | Tipos de telemetría compartidos, análisis de especificaciones de atajos y utilidades de entorno de socket Unix/pantalla no bloqueantes. |
| **`driver/`** | Módulos de kernel C DKMS personalizados (`hp-wmi` y `hp-omen-extra`) con detección de Clang/LLVM y soporte de firma MOK para Secure Boot. |
| **`data/`** | Unidades de servicio `systemd` y `OpenRC`, política D-Bus (`org.hp.omen.conf`), configuración de sysusers, reglas udev (`99-omen-space.rules`) y lanzador `.desktop`. |
