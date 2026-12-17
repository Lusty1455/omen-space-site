---
title: Daemon backend
---

# Daemon de backend de OMEN Space (`omen-space-daemon`)

`omen-space-daemon` es el servicio de sistema privilegiado en Rust (`tokio` + `zbus`) que ejecuta todas las operaciones de hardware detrás de las interfaces D-Bus `org.hp.omen.*`.

## Módulos principales (`src/omen-space-daemon/src/`)

| Archivo | Responsabilidad |
| :--- | :--- |
| `main.rs` | Inicializa el registro, la base de datos de hardware (`boards.json`), el bucle de histéresis de la batería, el monitor de atajos y los servicios D-Bus. |
| `platform.rs` | Servicio `org.hp.omen.Platform` de nivel superior (`BatteryCare`, `BatteryLimitConfig`, `BypassBatteryLimit`, comprobaciones de capacidades, eventos de atajos). |
| `battery_limit.rs` | Máquina de estados de histéresis pura compatible con WMI `battery_charge_mode` (`inhibit`/`hold`/`auto`) y el umbral nativo `charge_control_end_threshold`. |
| `mux.rs` | Servicio `org.hp.omen.Mux`: resuelve las capacidades de BIOS `gpu_mux_supported_modes` / `boards.json`, aplica cambios válidos, calcula `reboot_pending` y lee la topología pasiva DRM/PCI D3cold. |
| `fan/` (`mod.rs`, `curves.rs`, `hwmon.rs`, `protection.rs`) | Servicio `org.hp.omen.Fan`: perfiles térmicos de BIOS, curvas de ventilador personalizadas independientes de CPU y GPU, delegación a EC, limpieza de polvo de ventiladores y protección térmica con 3 s de antirrebote / recuperación de máximo enclavado de EC. |
| `power.rs` / `undervolt.rs` / `ryzen.rs` | Intel RAPL (`PL1`/`PL2`), `TCC Offset`, offsets de voltaje MSR (respetando `UV_LOCK`), TGP/PPAB de GPU y ajuste AMD Ryzen SMU. |
| `game_automation.rs` / `power_automation.rs` / `gamemode.rs` | Cambio de perfil compartido por aplicación (`/etc/omen-space/app_profiles.json`), automatización de fuente de energía CA/CC y PM externo (`TLP` / `auto-cpufreq`), e integración de estado/D-Bus con Feral GameMode. |
| `netshape.rs` / `netprio.rs` / `netapps.rs` / `netdual.rs` / `netgames.rs` | Backend Network Booster `org.hp.omen.Network`: modelado antirrebufo con CAKE + IFB (`omen-ifb0`), priorización de juegos DSCP CS4 con nftables `inet omen_space` y detección de Steam/GameMode/juegos lanzados, telemetría de ancho de banda y límites de tasa por aplicación en `app.slice`, y enrutamiento de políticas Dual Force. |
| `settings_backup.rs` / `tuning_limits.rs` | Copia de seguridad/restauración JSON en un solo archivo (`ExportSettings`/`ImportSettings`) de `org.hp.omen.Settings`, y resolución dinámica de límites de CPU/RAPL/TCC/undervolt consciente del hardware desde `boards.json` + sysfs. |
| `rgb/` (`mod.rs`, `hardware.rs`, `lamparray.rs`, `hid_per_key.rs`, `primax_map.rs`, `effects.rs`, `key_layout.rs`) & `desktop_rgb.rs` | Backends RGB de 4 zonas, 1 zona, barra de luz, RGB de escritorio y HID por tecla (Darfon, HP LampArray, SteelSeries, Primax `0xFF13` McuSDK2) con animación por software y motores reactivos evdev. |
| `hotkey_monitor.rs` / `evdev_monitor.rs` | Escuchas evdev entre dispositivos para la tecla OMEN, el atajo del HUD rápido (`~/.config/omenspace/settings.json`) y eventos de escritura RGB reactiva/ondulada. |
| `sysmon/` (`mod.rs`, `interface.rs`, `gpu.rs`, `sensors.rs`, `stats.rs`, `network.rs`) | Recopiladores de telemetría que no despiertan el sistema y son seguros para `D3cold` (CPU, NVML + especificaciones GPU por sysfs PCI pasiva, unidades NVMe/SATA, salud de batería, sensor del chasis, rendimiento de red bajo demanda y latencia/jitter ICMP). |
| `security.rs` / `authz.rs` / `history.rs` | Servicio `org.hp.omen.Security`: auditoría de postura de seguridad del sistema (Secure Boot, firma de módulos MOK, TPM, bloqueo del kernel, mitigaciones de CPU, BIOS/fwupd, LUKS, cortafuegos), autorización de llamadores Polkit `everyday`/`sensitive` e historial de cambios de 500 entradas (`/var/lib/omen-space-daemon/history.json`). |
| `privacy.rs` / `alerts.rs` | Bloqueo de autorización de cámara web USB (`/etc/omen-space/privacy.json`), inspección de procesos con `/dev/video*` abiertos y alertas opcionales de BadUSB USB / nuevos oyentes TCP (`/etc/omen-space/alerts.json`). |
| `auto_updater.rs` | Comprobaciones de versión OTA (`stable`/`canary`), búsquedas de firmware `fwupd` y orquestación de actualizaciones en `/var/cache/omen-space/repo` propiedad de root con verificación de `OMEN_EXPECTED_COMMIT`. |

## Fronteras de seguridad

- **Política D-Bus y Polkit (`data/org.hp.omen.conf`, `data/org.hp.omen.policy`):** Restringe la propiedad del bus a `root`, limita las invocaciones de métodos a `root`, `omen-hw`, `wheel` y `adm`, y exige autorización de Polkit (`org.hp.omen.everyday` para sesiones locales activas; `org.hp.omen.sensitive` con autenticación de administrador para voltaje/TCC, límites de energía, protección térmica, GPU MUX, correcciones de teclado, importación de ajustes, reactivación de cámara y actualizaciones).
- **Actualizaciones propiedad de root:** Las actualizaciones integradas solo ejecutan el `setup.sh` de una copia local cuando el script, la copia, `.git/config`, `.git/hooks` y todos los directorios padre son propiedad de `root` y no son escribibles por otros; de lo contrario, compilan desde `/var/cache/omen-space/repo` (con los hooks deshabilitados).
- **Validación de entrada:** Los límites numéricos y las listas permitidas se aplican en Rust antes de cualquier escritura en sysfs, MSR o WMI.
