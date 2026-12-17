# Daemon backend di OMEN Space (`omen-space-daemon`)

`omen-space-daemon` è il servizio di sistema Rust privilegiato (`tokio` + `zbus`) che esegue tutte le operazioni hardware dietro le interfacce D-Bus `org.hp.omen.*`.

## Moduli principali (`src/omen-space-daemon/src/`)

| File | Responsabilità |
| :--- | :--- |
| `main.rs` | Inizializza logging, database hardware (`boards.json`), ciclo di isteresi della batteria, monitor hotkey e servizi D-Bus. |
| `platform.rs` | Servizio di primo livello `org.hp.omen.Platform` (`BatteryCare`, `BatteryLimitConfig`, `BypassBatteryLimit`, controlli delle capacità, eventi hotkey). |
| `battery_limit.rs` | Macchina a stati di pura isteresi che supporta WMI `battery_charge_mode` (`inhibit`/`hold`/`auto`) e `charge_control_end_threshold` nativo. |
| `mux.rs` | Servizio `org.hp.omen.Mux`: risolve le capacità del BIOS `gpu_mux_supported_modes` / `boards.json`, applica solo switch validi, calcola `reboot_pending` e legge la topologia DRM/PCI D3cold passiva. |
| `fan/` (`mod.rs`, `curves.rs`, `hwmon.rs`, `protection.rs`) | Servizio `org.hp.omen.Fan`: profili termici BIOS, curve ventole personalizzate indipendenti per CPU e GPU, delega all'EC, pulizia polvere delle ventole e protezione termica con debounce di 3 s / recupero EC max-latch. |
| `power.rs` / `undervolt.rs` / `ryzen.rs` | Intel RAPL (`PL1`/`PL2`), `TCC Offset`, offset di tensione MSR (rispettando `UV_LOCK`), GPU TGP/PPAB e tuning AMD Ryzen SMU. |
| `game_automation.rs` / `power_automation.rs` / `gamemode.rs` | Cambio di profilo condiviso per applicazione (`/etc/omen-space/app_profiles.json`), automazione in base all'alimentazione AC/DC e al PM esterno (`TLP` / `auto-cpufreq`) e integrazione con stato/D-Bus di Feral GameMode. |
| `netshape.rs` / `netprio.rs` / `netapps.rs` / `netdual.rs` / `netgames.rs` | Backend Network Booster `org.hp.omen.Network`: shaping anti-bufferbloat CAKE + IFB (`omen-ifb0`), `inet omen_space` nftables con priorità DSCP CS4 per i giochi e rilevamento di Steam/GameMode/giochi avviati, telemetria di banda e limiti di velocità per app su `app.slice` e policy routing Dual Force. |
| `settings_backup.rs` / `tuning_limits.rs` | Backup/ripristino JSON in un unico file (`ExportSettings`/`ImportSettings`) per `org.hp.omen.Settings` e risoluzione dinamica dei limiti CPU/RAPL/TCC/undervolt consapevole dell'hardware da `boards.json` + sysfs. |
| `rgb/` (`mod.rs`, `hardware.rs`, `lamparray.rs`, `hid_per_key.rs`, `primax_map.rs`, `effects.rs`, `key_layout.rs`) & `desktop_rgb.rs` | Backend RGB a 4 zone, 1 zona, lightbar, Desktop RGB e HID per tasto (Darfon, HP LampArray, SteelSeries, Primax `0xFF13` McuSDK2) con motori di animazione software ed evdev reattivi. |
| `hotkey_monitor.rs` / `evdev_monitor.rs` | Listener evdev multi-dispositivo per il tasto OMEN, lo hotkey dell'HUD rapido (`~/.config/omenspace/settings.json`) e gli eventi di digitazione RGB reattivi/ripple. |
| `sysmon/` (`mod.rs`, `interface.rs`, `gpu.rs`, `sensors.rs`, `stats.rs`, `network.rs`) | Collettori di telemetria non invasivi e compatibili con `D3cold` (CPU, specifiche GPU NVML + PCI sysfs passivo, unità NVMe/SATA, salute della batteria, sensore chassis, throughput di rete su richiesta e latenza/jitter ICMP). |
| `security.rs` / `authz.rs` / `history.rs` | Servizio `org.hp.omen.Security`: audit della postura di sicurezza del sistema (Secure Boot, firma dei moduli MOK, TPM, kernel lockdown, mitigazioni CPU, BIOS/fwupd, LUKS, firewall), autorizzazione dei chiamanti Polkit `everyday`/`sensitive` e cronologia delle modifiche con 500 voci (`/var/lib/omen-space-daemon/history.json`). |
| `privacy.rs` / `alerts.rs` | Blocco autorizzativo della webcam USB (`/etc/omen-space/privacy.json`), ispezione dei processi che aprono `/dev/video*` e avvisi opt-in per USB BadUSB / nuovi listener TCP (`/etc/omen-space/alerts.json`). |
| `auto_updater.rs` | Controlli di versione OTA (`stable`/`canary`), ricerche firmware `fwupd` e orchestrazione degli aggiornamenti in `/var/cache/omen-space/repo` di proprietà di root con verifica `OMEN_EXPECTED_COMMIT`. |

## Confini di sicurezza

- **Policy D-Bus e Polkit (`data/org.hp.omen.conf`, `data/org.hp.omen.policy`):** limita la proprietà del bus a `root`, circoscrive le invocazioni dei metodi a `root`, `omen-hw`, `wheel` e `adm`, e applica l'autorizzazione Polkit (`org.hp.omen.everyday` per le sessioni locali attive; `org.hp.omen.sensitive` per l'autenticazione da amministratore su tensione/TCC, limiti di potenza, protezione termica, GPU MUX, correzioni tastiera, importazione impostazioni, riattivazione della fotocamera e aggiornamenti).
- **Aggiornamenti di proprietà di root:** gli aggiornamenti in-app eseguono `setup.sh` di un checkout locale solo quando lo script, il checkout, `.git/config`, `.git/hooks` e ogni directory superiore sono di proprietà di root e non scrivibili da altri; in caso contrario compilano da `/var/cache/omen-space/repo` (hook disabilitati).
- **Validazione degli input:** i limiti numerici e le allowlist vengono applicati in Rust prima di qualsiasi scrittura su sysfs, MSR o WMI.
