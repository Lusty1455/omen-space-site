---
title: Arka Uç Servisi
---

# OMEN Space Arka Uç Servisi (`omen-space-daemon`)

`omen-space-daemon`, `org.hp.omen.*` D-Bus arayüzleri arkasındaki tüm donanım işlemlerini yürüten, ayrıcalıklı Rust (`tokio` + `zbus`) sistem servisidir.

## Ana Modüller (`src/omen-space-daemon/src/`)

| Dosya | Sorumluluk |
| :--- | :--- |
| `main.rs` | Günlük kaydını, donanım veritabanını (`boards.json`), pil histerezis döngüsünü, kısayol izleyicisini ve D-Bus servislerini başlatır. |
| `platform.rs` | Üst düzey `org.hp.omen.Platform` servisi (`BatteryCare`, `BatteryLimitConfig`, `BypassBatteryLimit`, yetenek denetimleri, kısayol olayları). |
| `battery_limit.rs` | WMI `battery_charge_mode` (`inhibit`/`hold`/`auto`) ve yerel `charge_control_end_threshold` değerini destekleyen saf histerezis durum makinesi. |
| `mux.rs` | `org.hp.omen.Mux` servisi: BIOS `gpu_mux_supported_modes` / `boards.json` yeteneklerini çözer, geçerli geçişleri zorunlu kılar, `reboot_pending` hesaplar ve pasif DRM/PCI D3cold topolojisini okur. |
| `fan/` (`mod.rs`, `curves.rs`, `hwmon.rs`, `protection.rs`) | `org.hp.omen.Fan` servisi: BIOS termal profilleri, bağımsız CPU ve GPU özel fan eğrileri, EC delegasyonu, fan toz temizliği ve 3 sn gecikmeli termal koruma / EC maksimum mandal kurtarma. |
| `power.rs` / `undervolt.rs` / `ryzen.rs` | Intel RAPL (`PL1`/`PL2`), `TCC Offset`, MSR gerilim ofsetleri (`UV_LOCK`'a saygı gösterir), GPU TGP/PPAB ve AMD Ryzen SMU ayarı. |
| `game_automation.rs` / `power_automation.rs` / `gamemode.rs` | Paylaşılan uygulama başına profil değiştirme (`/etc/omen-space/app_profiles.json`), AC/DC güç kaynağı ve harici PM (`TLP` / `auto-cpufreq`) otomasyonu ve Feral GameMode durum/D-Bus entegrasyonu. |
| `netshape.rs` / `netprio.rs` / `netapps.rs` / `netdual.rs` / `netgames.rs` | `org.hp.omen.Network` Network Booster arka ucu: CAKE + IFB (`omen-ifb0`) tampon şişmesi önleyici şekillendirme, `inet omen_space` nftables DSCP CS4 oyun önceliklendirmesi ve Steam/GameMode/başlatılan oyun algılama, uygulama başına `app.slice` bant genişliği telemetrisi ve hız limitleri ve Dual Force ilke yönlendirmesi. |
| `settings_backup.rs` / `tuning_limits.rs` | `org.hp.omen.Settings` tek dosyalı JSON yedekleme/geri yükleme (`ExportSettings`/`ImportSettings`) ve `boards.json` + sysfs'den dinamik, donanım farkındalıklı CPU/RAPL/TCC/undervolt limit çözümlemesi. |
| `rgb/` (`mod.rs`, `hardware.rs`, `lamparray.rs`, `hid_per_key.rs`, `primax_map.rs`, `effects.rs`, `key_layout.rs`) & `desktop_rgb.rs` | 4 bölgeli, 1 bölgeli, ışık çubuğu, Masaüstü RGB ve HID tuş başına arka uçlar (Darfon, HP LampArray, SteelSeries, Primax `0xFF13` McuSDK2); yazılım animasyonu ve evdev tepkisel motorları ile. |
| `hotkey_monitor.rs` / `evdev_monitor.rs` | OMEN tuşu, Hızlı HUD kısayolu (`~/.config/omenspace/settings.json`) ve tepkisel/dalga RGB yazma olayları için cihazlar arası evdev dinleyicileri. |
| `sysmon/` (`mod.rs`, `interface.rs`, `gpu.rs`, `sensors.rs`, `stats.rs`, `network.rs`) | Uyandırmayan, `D3cold` güvenli telemetri toplayıcıları (CPU, NVML + pasif PCI sysfs GPU özellikleri, NVMe/SATA diskler, pil sağlığı, kasa sensörü, isteğe bağlı ağ verimi ve ICMP gecikme/jitter). |
| `security.rs` / `authz.rs` / `history.rs` | `org.hp.omen.Security` servisi: sistem güvenlik duruşu denetimi (Secure Boot, MOK modül imzalama, TPM, çekirdek kilidi, CPU azaltımları, BIOS/fwupd, LUKS, güvenlik duvarı), Polkit `everyday`/`sensitive` çağıran yetkilendirmesi ve 500 girdilik değişiklik geçmişi (`/var/lib/omen-space-daemon/history.json`). |
| `privacy.rs` / `alerts.rs` | USB web kamerası yetkilendirme kilidi (`/etc/omen-space/privacy.json`), açık `/dev/video*` süreç incelemesi ve isteğe bağlı USB BadUSB / yeni TCP dinleyici uyarıları (`/etc/omen-space/alerts.json`). |
| `auto_updater.rs` | OTA sürüm denetimleri (`stable`/`canary`), `fwupd` ürün yazılımı aramaları ve `OMEN_EXPECTED_COMMIT` doğrulamasıyla root sahipli `/var/cache/omen-space/repo` güncelleme düzenlemesi. |

## Güvenlik Sınırları

- **D-Bus İlkesi ve Polkit (`data/org.hp.omen.conf`, `data/org.hp.omen.policy`):** Veri yolu sahipliğini `root` ile sınırlar, yöntem çağrılarını `root`, `omen-hw`, `wheel` ve `adm` ile kapsamlar ve Polkit yetkilendirmesini zorunlu kılar (etkin yerel oturumlar için `org.hp.omen.everyday`; gerilim/TCC, güç limitleri, termal koruma, GPU MUX, klavye düzeltmeleri, ayar içe aktarma, kamera yeniden etkinleştirme ve güncellemeler için yönetici kimlik doğrulaması isteyen `org.hp.omen.sensitive`).
- **Root Sahipli Güncellemeler:** Uygulama içi güncellemeler, yalnızca betik, kopya çalışma alanı, `.git/config`, `.git/hooks` ve tüm üst dizinler `root` sahipliğinde ve başkaları tarafından yazılamaz durumdaysa yerel kopyanın `setup.sh` betiğini çalıştırır; aksi halde `/var/cache/omen-space/repo` içinden (kancalar devre dışı) derler.
- **Girdi Doğrulama:** Herhangi bir sysfs, MSR veya WMI yazması gerçekleşmeden önce sayısal sınırlar ve izin listeleri Rust içinde zorunlu kılınır.
