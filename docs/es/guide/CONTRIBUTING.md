---
title: Contribuir
---

# Contribuir a OMEN Space

¡Gracias por contribuir a **OMEN Space**! Se aceptan pull requests que abarquen desde informes de verificación de placas hasta correcciones de controladores del kernel y mejoras de interfaz.

## Entorno de desarrollo

1. **Requisitos previos:**
   - Cadena de herramientas estable de Rust (`rustup` con `clippy` y `rustfmt`)
   - `libgtk-4-dev`, `libadwaita-1-dev`, `libdbus-1-dev`, `libudev-dev`, `libhidapi-dev`, `pkg-config`
   - Cabeceras del kernel de Linux (si se edita `driver/`)

2. **Compilación, pruebas y lint locales:**
   ```bash
   cargo fmt --all -- --check
   cargo check --workspace --locked
   cargo test --workspace
   cargo clippy --workspace --all-targets -- -D warnings
   ```
   (Para cambios en el controlador del kernel, compila también los módulos con `make -C driver` y revisa `git status` después de `make -C driver clean`.)

## Reglas de arquitectura

1. **Privilegios divididos ([SECURITY.md](https://github.com/omenspace/omen-space/blob/main/SECURITY.md)):**
   - `omen-gui`, `omen-cli`, `omen-tray` y `omen-overlay` **nunca** deben requerir `sudo`.
   - Toda E/S de hardware (`/sys/`, `/dev/hidraw*`, MSR, EC) pertenece estrictamente a `omen-space-daemon` o `driver/` y debe validar/limitar las entradas.
2. **D-Bus y condicionamiento por hardware:**
   - Revisa `data/org.hp.omen.conf` al añadir interfaces D-Bus.
   - Condiciona con elegancia las funciones opcionales de BIOS/hardware (`gpu_mux_supported_modes`, `battery_charge_mode`, PIDs por tecla) para que los portátiles no compatibles nunca muestren controles defectuosos.
3. **Nunca bloquear el hilo principal de GTK:**
   - Despacha el trabajo de D-Bus/procesos mediante `glib::spawn_future_local` + handles del runtime `tokio` en lugar de bloquear los hilos de GTK.
4. **Localización:**
   - Actualiza las cadenas **EN**, **TR**, **ES**, **IT** y **ZH** en `src/omen-gui/src/i18n/{en,tr,es,it,zh}.rs`, escapando el `&` literal como `&amp;` en filas/grupos de marcado de Adwaita.

## Enviar un pull request

Sigue `.github/PULL_REQUEST_TEMPLATE.md` y revisa [CODE_REVIEW_GUIDE.md](https://github.com/omenspace/omen-space/blob/main/docs/CODE_REVIEW_GUIDE.md) antes de abrir un PR contra `main`.
