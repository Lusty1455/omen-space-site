---
title: Katkıda Bulunma
---

# OMEN Space'e Katkıda Bulunma

**OMEN Space**'e katkıda bulunduğunuz için teşekkürler! Kart doğrulama raporlarından çekirdek sürücüsü düzeltmelerine ve arayüz iyileştirmelerine kadar çekme istekleri memnuniyetle karşılanır.

## Geliştirme Ortamı

1. **Ön Koşullar:**
   - Kararlı Rust araç zinciri (`clippy` ve `rustfmt` içeren `rustup`)
   - `libgtk-4-dev`, `libadwaita-1-dev`, `libdbus-1-dev`, `libudev-dev`, `libhidapi-dev`, `pkg-config`
   - Linux çekirdek başlıkları (`driver/` düzenleniyorsa)

2. **Yerel Derleme, Test ve Lint:**
   ```bash
   cargo fmt --all -- --check
   cargo check --workspace --locked
   cargo test --workspace
   cargo clippy --workspace --all-targets -- -D warnings
   ```
   (Çekirdek sürücüsü değişiklikleri için ayrıca `make -C driver` ile modülleri derleyin ve `make -C driver clean` sonrasında `git status` durumunu kontrol edin.)

## Mimari Kurallar

1. **Ayrıcalıkları Bölme ([SECURITY.md](https://github.com/omenspace/omen-space/blob/main/SECURITY.md)):**
   - `omen-gui`, `omen-cli`, `omen-tray` ve `omen-overlay` **asla** `sudo` gerektirmemelidir.
   - Tüm donanım G/Ç işlemleri (`/sys/`, `/dev/hidraw*`, MSR, EC) kesinlikle `omen-space-daemon` veya `driver/` içinde olmalı ve girdileri doğrulamalı/sınırlamalıdır.
2. **D-Bus ve Donanım Denetimi:**
   - D-Bus arayüzleri eklerken `data/org.hp.omen.conf` dosyasını kontrol edin.
   - İsteğe bağlı BIOS/donanım özelliklerini (`gpu_mux_supported_modes`, `battery_charge_mode`, Per-Key PID'leri) zarifçe denetleyin; böylece desteklenmeyen dizüstü bilgisayarlar bozuk denetimler göstermez.
3. **GTK Ana İş Parçacığını Asla Engellemeyin:**
   - GTK iş parçacıklarını engellemek yerine D-Bus/süreç işlerini `glib::spawn_future_local` + `tokio` çalışma zamanı tutamaçları aracılığıyla dağıtın.
4. **Yerelleştirme:**
   - `src/omen-gui/src/i18n/{en,tr,es,it,zh}.rs` dosyalarındaki **EN**, **TR**, **ES**, **IT** ve **ZH** dizelerini güncelleyin; Adwaita biçimlendirme satırları/grupları için değişmez `&` karakterini `&amp;` olarak kaçışlayın.

## Çekme İsteği Gönderme

Lütfen `.github/PULL_REQUEST_TEMPLATE.md` dosyasını izleyin ve `main` dalına karşı bir PR açmadan önce [CODE_REVIEW_GUIDE.md](https://github.com/omenspace/omen-space/blob/main/docs/CODE_REVIEW_GUIDE.md) belgesini inceleyin.
