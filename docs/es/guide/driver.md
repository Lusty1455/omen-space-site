---
title: Controlador del kernel
---

# Controlador del kernel (`hp-wmi` & `hp-omen-extra` DKMS)

El directorio [`driver/`](https://github.com/omenspace/omen-space/tree/main/driver) compila dos módulos del kernel Linux mediante DKMS:

- **`hp-wmi`**: Controlador WMI de plataforma HP mejorado que expone perfiles térmicos del portátil, capacidades/cambio de MUX, modo de carga de batería (`0x2B`), sensor del chasis y controles TGP/PPAB de GPU.
- **`hp-omen-extra`**: Controlador complementario que expone controles RGB estándar `/sys/class/leds` `led-class-multicolor` (`hp::kbd_backlight`, `hp::kbd_zoned_backlight-*`, `hp::lightbar-0..3`) e interfaces de hardware cuando son necesarias.

## Interfaces sysfs y LED expuestas (`hp-wmi` / `hp-omen-extra`)

| Ruta sysfs | Acceso | Descripción |
| :--- | :--- | :--- |
| `/sys/devices/platform/hp-wmi/gpu_mux_mode` | RW | Selector GPU MUX de BIOS (`0=hybrid`, `1=discrete`, `2=advanced`, `3=integrated`). Se verifica contra la máscara de hardware antes de escribir. |
| `/sys/devices/platform/hp-wmi/gpu_mux_supported_modes` | RO | Lista separada por espacios de los modos anunciados por BIOS `HPWMI_GET_SYSTEM_DESIGN_DATA` (p. ej., `hybrid discrete` o `hybrid discrete advanced`). |
| `/sys/devices/platform/hp-wmi/battery_charge_mode` | RW | Control de carga HP WMI heredado `0x2B` (`GBCC`/`SBCC`) (`auto`, `inhibit`, `hold`); se rechazan los comandos inseguros de descarga forzada/envío. |
| `/sys/devices/platform/hp-wmi/gpu_tgp` / `gpu_ppab` | RW | Conmutadores de GPU Dynamic Boost / Total Graphics Power en sistemas Victus S / OMEN compatibles. |
| `/sys/devices/platform/hp-wmi/chassis_temp` | RO | Sensor de superficie de placa WMI `0x23` del firmware (con guardas de placa para abortos WMBA). |
| `/sys/devices/platform/hp-wmi/hwmon/hwmon*/fan*_target` | RW | Objetivos de velocidad del ventilador y telemetría RPM en vivo. |

## Notas de DKMS y Secure Boot

- `driver/dkms.conf` detecta automáticamente si el kernel en ejecución se compiló con **Clang/LLVM** (`/proc/version`) y pasa `LLVM=1` cuando es necesario (p. ej., CachyOS / kernels LLVM).
- `setup.sh` y `driver/setup.sh` admiten la firma automática de MOK para Secure Boot (reutilizando claves `shim-signed` de la distribución cuando están presentes) y la compresión `.ko.xz` / `.ko.zst` compatible con el kernel.
