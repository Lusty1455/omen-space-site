---
title: Instalación
---

# Instalación

OMEN Space ofrece un instalador de una línea para las versiones estable y canary, además de instrucciones de compilación manual para Ubuntu/Debian, Fedora, Arch Linux y openSUSE, un `PKGBUILD` de Arch Linux y flakes de NixOS.

El instalador detecta automáticamente tu distribución, instala las dependencias de compilación, compila el espacio de trabajo de Rust y registra los controladores del kernel DKMS `hp-wmi` y `hp-omen-extra` (con firma automática MOK para Secure Boot).

## Estable

Recomendado para la mayoría de usuarios. Instala la última versión etiquetada:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable
```

## Canary

Sigue directamente los últimos commits de la rama `main`. Espera actualizaciones más rápidas y cambios ocasionalmente menos probados:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --canary
```

## Compilación manual

Para Ubuntu/Debian, Fedora, Arch y openSUSE. Asegúrate de que tu usuario tenga `git`, un toolchain estable de Rust (`rustup` con `clippy` y `rustfmt`) y las dependencias de compilación necesarias, y ejecuta:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
sudo ./setup.sh install
```

Las dependencias de compilación habituales incluyen `libgtk-4-dev`, `libadwaita-1-dev`, `libdbus-1-dev`, `libudev-dev`, `libhidapi-dev`, `pkg-config` y las cabeceras del kernel de Linux para compilar el controlador DKMS. Los nombres de los paquetes varían según la distribución.

## Arch Linux (PKGBUILD)

Compila e instala el paquete localmente con `makepkg`:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
makepkg -si
```

## NixOS (Flakes)

Instala de forma declarativa desde el flake oficial:

```bash
nix profile install github:omenspace/omen-space
```

También puedes añadir el flake como entrada en tu configuración de NixOS. Los flakes deben estar habilitados.

## Actualizar y desinstalar

Desde una copia existente, vuelve a compilar e instalar, o elimina todo limpiamente:

```bash
sudo ./setup.sh update      # Obtiene los últimos cambios, recompila y reinstala
sudo ./setup.sh uninstall   # Elimina daemon, interfaz y módulos DKMS limpiamente
```

Para cambiar de canal de versión, vuelve a ejecutar el instalador de una línea con `--stable` o `--canary`. Tras la instalación, comprueba el servicio y la telemetría con:

```bash
systemctl status omen-space-daemon
omen-cli system info
```
