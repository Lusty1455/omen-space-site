---
title: Grafik Arayüzü
---

# OMEN Space GUI (`omen-gui`)

**Rust**, **GTK4** ve **Libadwaita** ile geliştirilen `omen-gui`, root ayrıcalıkları olmadan duyarlı bir masaüstü kontrol merkezi sunar.

## Gezinme Düzeni (`main.rs`)

- **Temel Donanım Sekmeleri (Kenar Çubuğu):**
  1. **Performans** (`performance_control.rs` + `monitoring::build_telemetry_dock()`): Özel SVG simgeleri ve kompakt üst başlık güç eşitleme hapları (**System PM** / **Battery Eco**, `TLP`/`auto-cpufreq` algılamalı) ile Eco / Dengeli / Performans profilleri; Fan Otomatik / Maks / Özel / Ön Ayarlar / **+ Yeni Ön Ayar** / EC'ye Devret; tam genişlikte temaya uyarlanabilen CPU ve GPU eğri düzenleyici ve görünüm alanının altına sabitlenmiş çerçevesiz **CPU | GPU | Cihaz Durumu** telemetri yerleşkesi.
  2. **Güç ve Pil** (`undervolt.rs`, `undervolt_trial.rs`): Üstte **Pil Şarj Sınırlayıcı** (histerezis durdurma/başlatma eşikleri, kapanma sırasında tutma koruması, tek seferlik %100 atlama), ardından CPU gerilim ofsetleri (büyük ofsetler için 60 sn'lik deneme onayı), RAPL `PL1`/`PL2` ve TCC tavanı.
  3. **Grafik Değiştirici** (`mux.rs`): Donanım denetimli mod kartları (Advanced Optimus ve Integrated yalnızca BIOS destekliyorsa görünür), bağlı ekran yönlendirmesi, pasif D3cold durumu ve tek tıkla PRIME Offload başlatma kopyası.
  4. **Sistem Monitörü** (`monitoring/`): Segmente **Hardware | Network** başlık değiştirici ve canlı özet şeridi (**System Power**, **Power Profile**, **Fan Mode** ve canlı **Network** verimi). **Hardware**, değiştirilebilir 60 saniyelik **Power / Temp / Load** Cairo alan grafikleri, **Memory & Storage**, **Battery & Power** ve ürün yazılımı meta verileriyle birleşik CPU ve GPU telemetri panellerini gösterir; **Network**, 3 bağımsız panel barındırır (yalnızca eşlenmişleri hedefleyen `WatchNetwork` pinglemeli 3 dakikalık ağ hızı/gecikme telemetrisi, aşamalı açığa çıkarma ve `omen-cli game-run` kopyası içeren Network Booster denetimleri ve uygulama başına trafik/limitler).
  5. **RGB Studio** (`keyboardrgb/` + `desktop_rgb_gui.rs`): Otomatik işletim sistemi düzeni algılamalı (`EN / DE / TR-Q / IT / ES`) etkileşimli daemon beslemeli klavye, ışık çubuğu ve masaüstü bölge boyayıcı + animasyon ön ayarları.
  6. **Profil Yöneticisi** (`appprofiles.rs`): Otomatik uygulama başına performans ve fan kuralları (Wayland ve X11).
  7. **Güvenlik** (`security.rs`): Salt okunur sistem güvenlik duruşu denetimleri (Secure Boot, MOK modül imzalama, TPM, çekirdek kilidi, CPU azaltımları, BIOS/fwupd, LUKS, güvenlik duvarı), Polkit yetkilendirmesi ve undervolt koruma durumu, root sahipli güncelleme kaynağı durumu, web kamerası/mikrofon gizlilik denetimleri, isteğe bağlı USB BadUSB ve yeni TCP dinleyici uyarıları ve aranabilir değişiklik geçmişi.
- **Sabitlenmiş Alt Öğe — Birleşik Ayarlar Merkezi (`settings.rs`):**
  - Segmente hap sekmeleri (**General | Updates | Diagnostics**); uygulama tercihleri (`General`), OTA + `fwupd` ürün yazılımı güncellemeleri (`updater/`) ve tek tıkla GitHub tanılama dökümleri (`debug_center.rs`) barındırır.

## Arayüz Ölçekleme ve Yerelleştirme

- **Arayüz Ölçeği (`ui_scale.rs`):** `Ctrl+Shift+Plus` / `Minus` / `0`, CSS `px` uzunluklarını ve `gtk-xft-dpi` değerini `%80` ile `%200` arasında temiz şekilde yeniden ölçekler.
- **Yerelleştirme (`i18n/`):** Çalışma zamanında değiştirilebilen **English**, **Türkçe**, **Español**, **简体中文** ve **Italiano**.
