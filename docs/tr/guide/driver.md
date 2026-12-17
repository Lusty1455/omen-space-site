---
title: Çekirdek Sürücüsü
---

# Çekirdek Sürücüsü (`hp-wmi` & `hp-omen-extra` DKMS)

[`driver/`](https://github.com/omenspace/omen-space/tree/main/driver) dizini DKMS aracılığıyla iki Linux çekirdek modülü derler:

- **`hp-wmi`**: Dizüstü termal profillerini, MUX yetenekleri/geçişini, pil şarj modunu (`0x2B`), kasa sensörünü ve GPU TGP/PPAB ayarlarını açığa çıkaran geliştirilmiş HP platform WMI sürücüsü.
- **`hp-omen-extra`**: Standart `/sys/class/leds` `led-class-multicolor` RGB denetimlerini (`hp::kbd_backlight`, `hp::kbd_zoned_backlight-*`, `hp::lightbar-0..3`) ve gerektiğinde donanım arayüzlerini açığa çıkaran eşlikçi sürücü.

## Açığa Çıkan Sysfs ve LED Arayüzleri (`hp-wmi` / `hp-omen-extra`)

| Sysfs Yolu | Erişim | Açıklama |
| :--- | :--- | :--- |
| `/sys/devices/platform/hp-wmi/gpu_mux_mode` | RW | BIOS GPU MUX seçici (`0=hybrid`, `1=discrete`, `2=advanced`, `3=integrated`). Yazmadan önce donanım maskesine göre doğrulanır. |
| `/sys/devices/platform/hp-wmi/gpu_mux_supported_modes` | RO | BIOS `HPWMI_GET_SYSTEM_DESIGN_DATA` tarafından bildirilen boşlukla ayrılmış mod listesi (ör. `hybrid discrete` veya `hybrid discrete advanced`). |
| `/sys/devices/platform/hp-wmi/battery_charge_mode` | RW | Eski HP WMI `0x2B` (`GBCC`/`SBCC`) şarj denetimi (`auto`, `inhibit`, `hold`); güvenli olmayan zorla deşarj/gönderim komutları reddedilir. |
| `/sys/devices/platform/hp-wmi/gpu_tgp` / `gpu_ppab` | RW | Desteklenen Victus S / OMEN sistemlerinde GPU Dynamic Boost / Total Graphics Power geçişleri. |
| `/sys/devices/platform/hp-wmi/chassis_temp` | RO | Ürün yazılımı WMI `0x23` kart yüzeyi sensörü (WMBA-iptal kart korumaları ile). |
| `/sys/devices/platform/hp-wmi/hwmon/hwmon*/fan*_target` | RW | Fan hızı hedefleri ve canlı RPM telemetrisi. |

## DKMS ve Secure Boot Notları

- `driver/dkms.conf`, çalışan çekirdeğin **Clang/LLVM** ile derlenip derlenmediğini otomatik algılar (`/proc/version`) ve gerektiğinde `LLVM=1` geçirir (ör. CachyOS / LLVM çekirdekleri).
- `setup.sh` ve `driver/setup.sh`, otomatik Secure Boot MOK imzalamayı (mevcut dağıtım `shim-signed` anahtarlarını yeniden kullanarak) ve çekirdekle uyumlu `.ko.xz` / `.ko.zst` sıkıştırmayı destekler.
