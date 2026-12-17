---
title: Descripción general de la documentación
---

# Descripción general de la documentación

Bienvenido a la documentación de **OMEN Space**. OMEN Space es un centro de control nativo de hardware para Linux para portátiles HP OMEN, Victus y Transcend, creado con Rust, GTK4 y Libadwaita.

## Primeros pasos

- [Instalación](/es/guide/install) — Instalador de una línea para versiones estable y canary, compilación manual, `PKGBUILD` de Arch y flakes de NixOS.

## Documentación

- [Arquitectura](/es/guide/architecture) — Cómo interactúa OMEN Space con el hardware HP/Intel/AMD/NVIDIA, sus límites D-Bus y la estructura del espacio de trabajo.
- [Daemon backend](/es/guide/backend) — El servicio privilegiado `omen-space-daemon`, sus módulos y sus fronteras de seguridad.
- [Controlador del kernel](/es/guide/driver) — Los módulos DKMS `hp-wmi` y `hp-omen-extra`, las interfaces sysfs y las notas sobre Secure Boot.
- [Interfaz gráfica](/es/guide/gui) — La aplicación de escritorio GTK4 + Libadwaita, su navegación, escalado y localización.
- [Línea de comandos](/es/guide/cli) — La interfaz de terminal sin privilegios `omen-cli` y el panel interactivo.
- [Bandeja del sistema](/es/guide/tray) — El applet ligero `omen-tray` StatusNotifierItem y el atajo del HUD rápido.
- [Teclas macro](/es/guide/macro-keys) — Programación experimental de teclas macro de hardware P1–P6 y modelos compatibles.
- [Contribuir](/es/guide/CONTRIBUTING) — Entorno de desarrollo, reglas de arquitectura y guía para pull requests.
