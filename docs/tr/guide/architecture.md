---
title: Mimari
---

# OMEN Space Mimari Haritası

Bu belge, **OMEN Space**'in HP/Intel/AMD/NVIDIA donanımıyla nasıl etkileşim kurduğunu, süreçler arası iletişim sınırlarını ve çalışma alanının düzenini özetler.

## 1. Üst Düzey Mimari

OMEN Space, Linux Sistem **D-Bus** üzerinde **ayrıcalıkları bölünmüş bir istemci-sunucu mimarisi** izler:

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

### Ayrıcalıklar neden bölünmüş?
Doğrudan donanım işlemleri (fan hedefleri, WMI/EC yazmaları, MSR/RAPL limitleri, ürün yazılımı pil şarj modları, HID aydınlatma paketleri) `root` gerektirir. Donanım yazmalarını `omen-space-daemon` içinde izole etmek ve doğrulanmış bir D-Bus API sunmak, tüm masaüstü istemcilerini tamamen ayrıcalıksız tutar.

---

## 2. Çalışma Alanı Crate'leri ve Dizinleri

| Crate / Yol | Rol |
| :--- | :--- |
| **`src/omen-space-daemon/`** | Kök donanım arka uç servisi (`tokio` + `zbus`); termal profilleri, bağımsız CPU/GPU fan eğrilerini, WMI `0x2B` / yerel pil şarj limitlerini, Intel RAPL/MSR ve Ryzen SMU'yu, GPU MUX/PRIME topolojisini (`D3cold` güvenli pasif sysfs telemetrisi), USB HID RGB'yi, Network Booster'ı (`org.hp.omen.Network`), Ayarlar yedeklemeyi (`org.hp.omen.Settings`) ve evdev kısayollarını yönetir. |
| **`src/omen-gui/`** | GTK4 + Libadwaita masaüstü uygulaması (segmente **Hardware \| Network** Sistem Monitörü dahil 6 temel donanım sekmesi + **General \| Updates \| Diagnostics** içeren birleşik Ayarlar Merkezi, hibrit dGPU `GSK_RENDERER=gl` güvenli işleyici, arayüz ölçekleme, EN/TR/ES/ZH/IT yerelleştirme). |
| **`src/omen-overlay/`** | Hafif Wayland/X11 Hızlı HUD (`Shift+F2` varsayılan, yapılandırılabilir); anında profil/fan değiştirme ve canlı telemetri için hibrit dGPU'da varsayılan `GSK_RENDERER=gl` kullanır. |
| **`src/omen-tray/`** | Arka planda kısayol sinyali işlemeyi (`MacroKeyPressed`) ve donanım denetimli GPU MUX hızlı geçişlerini sahiplenen StatusNotifierItem sistem tepsisi uygulamacığı. |
| **`src/omen-cli/`** | Betiklenebilir CLI ve etkileşimli TUI (`omen-cli system info`, `omen-cli system network`, `omen-cli power set-mux`, `omen-cli game-run`, `omen-cli overlay toggle`). |
| **`src/omen-types/`** | Paylaşılan telemetri türleri, kısayol belirtimi ayrıştırma ve engellemeyen Unix soketi/görüntüleme ortamı yardımcı programları. |
| **`driver/`** | Özel DKMS C çekirdek modülleri (`hp-wmi` ve `hp-omen-extra`); Clang/LLVM algılama ve Secure Boot MOK imzalama desteği ile. |
| **`data/`** | `systemd` ve `OpenRC` servis birimleri, D-Bus ilkesi (`org.hp.omen.conf`), sysusers yapılandırması, udev kuralları (`99-omen-space.rules`) ve `.desktop` başlatıcısı. |
