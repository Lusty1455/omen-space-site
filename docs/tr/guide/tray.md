---
title: Sistem Tepsisi
---

# OMENSpace Tepsisi (`omen-tray`)

`omen-tray` crate'i, OMENSpace için hafif, göze batmayan bir sistem tepsisi (AppIndicator/KDE System Notification Item) simgesi sağlar. Bellek veya CPU döngülerini tüketmeden sürekli arka planda çalışacak şekilde tasarlanmıştır.

## Sorumluluklar ve Özellikler

1. **Arka Plan Varlığı:**
   - Ana GUI uygulamasından bağımsız çalışır.
   - GNOME (AppIndicator eklentisi aracılığıyla), KDE Plasma, XFCE ve Sway gibi modern masaüstü ortamlarının sistem tepsisine sorunsuz kaydolmak için `ksni` crate'ini kullanır.
2. **Hızlı İşlemler Bağlam Menüsü:**
   - **Launch GUI:** Tam `omen-gui` uygulamasını başlatmak için hızlı kısayol.
   - **Performans Modları:** `Performance`, `Balanced` ve `Eco` modları arasında hızlı geçiş için sağ tıklayın.
   - **Fan Modları:** `Auto` ve `Max` fan modları için hızlı geçiş.
   - **Çıkış:** Tepsi uygulamacığını düzgün şekilde sonlandırır.
3. **D-Bus Entegrasyonu:**
   - `omen-gui` ve `omen-cli` gibi tepsi uygulamacığı da tamamen ayrıcalıksızdır.
   - D-Bus (`org.hp.omen.*` arayüzleri) üzerinden root `omen-space-daemon` sürecine asenkron `zbus` mesajları gönderir.

## Teknik Mimari

### Temel Kütüphaneler
- **`ksni`**: StatusNotifierItem (SNI) protokolünü uygulayan bir Rust kütüphanesi. Eski X11 gömülü simgelerinin yerini alan, Linux sistem tepsileri için modern standarttır.
- **`zbus`**: DBus daemon ile iletişim kurmak için kullanılır.
- **`tokio`**: Asenkron çalışma zamanı. Tepsi basit bir uygulama olsa da DBus mesajlarını GUI/Tepsi olay döngüsünü engellemeden asenkron göndermek için `tokio` kullanır.

### Kod Dökümü (`src/main.rs`)

1. **`struct Tray`**:
   `ksni::Tray` trait'ini uygulayan temel yapı. Simgeyi (`omen-space`) ve başlığı tanımlar.
2. **`fn menu(&self)`**:
   Bu trait yöntemi gerçek açılır menü hiyerarşisini oluşturur:
   - Tıklanabilir düğmeler için `StandardItem` ve iç içe kategoriler için `SubMenu` kullanır (ör. "Güç Profili").
   - Bir öğeye tıklandığında `activate` kapanışı tetiklenir. DBus çağrıları için ayrı bir `tokio::spawn` görevi başlatılır; böylece tepsi menüsü anında kapanırken komut arka planda yürütülür.
3. **`get_conn()`**:
   DBus'a bağlanmayı deneyen yardımcı işlev. Varsayılan olarak Sistem veri yolunu kullanır, ancak test için gerekirse Oturum veri yoluna geri döner.
4. **`set_power_profile()` & `set_fan_mode()`**:
   Sırasıyla `/org/hp/omen/Power` ve `/org/hp/omen/Fan` uç noktalarını hedefleyen `conn.call_method()` çağrılarını yürüten yardımcı yöntemler.
5. **Ana Olay Döngüsü (`main()`)**:
   Günlük kaydını başlatır, `ksni::TrayService` oluşturur, onu başlatır ve ardından SNI sunucusu arka plan iş parçacığında çalışırken süreci canlı tutmak için sonsuz bir `tokio::time::sleep` döngüsüne girer.

## Hızlı HUD Yer Paylaşımı kısayolu (varsayılan Shift+F2)

Tepsi, hızlı HUD'un (`omen-overlay`) yaşam döngüsünü sahiplenir. Tuş basımından pencereye giden yol şöyledir:

1. `omen-space-daemon` (root) klavyeyi evdev aracılığıyla okur. Yer paylaşımı bağlamasını etkin kullanıcının `~/.config/omenspace/settings.json` dosyasından (`overlay_hotkey_code` + `overlay_hotkey_mods`, etiket `overlay_hotkey` içinde) yükler ve dosyayı yaklaşık saniyede bir yeniden okur; böylece değişiklik daemon yeniden başlatılmadan uygulanır. Varsayılan `Shift+F2`'dir (`KEY_F2`, kod 60). Bağlama, değiştiricilerle tam olarak eşleşmelidir — `Ctrl+Shift+F2`, bir `Shift+F2` bağlamasını tetiklemez.
2. Daemon `org.hp.omen.Platform.MacroKeyPressed("overlay")` D-Bus sinyalini yayınlar. `omen-cli overlay toggle` aynı sinyali yayar; bu da onu klavyeden sonra her şeyi test etmenin pratik bir yolu haline getirir.
3. `omen-tray` bu sinyale abonedir (ve bağlantı koparsa yeniden abone olur). `spawn_overlay()` çağrısını yapar.
4. `spawn_overlay()` bir **aç/kapa** işlemidir: geçerli kullanıcıya ait *canlı* bir `omen-overlay` sürecini arar (`overlay_proc::find_live_pids`, `/proc` okur ve zombileri yok sayar). Varsa sürece `SIGTERM` gönderilir; yoksa yeni bir süreç başlatılır ve arka plan iş parçacığı tarafından toplanır (reap).

### Kısayolu değiştirme

Ana GUI → **Settings → Global Hotkey → Set New Hotkey** bölümünü açın, ardından istediğiniz kombinasyona basın. `Esc` kaydediciyi iptal eder ve sıfırlama düğmesi `Shift+F2`'yi geri yükler. Kaydedici *fiziksel* evdev tuş kodunu saklar; böylece bağlama QWERTY olmayan düzenlerde de çalışmaya devam eder.

Aynı değerler `~/.config/omenspace/settings.json` dosyasında el ile de düzenlenebilir:

```json
"overlay_hotkey": "Ctrl+Shift+F5",
"overlay_hotkey_label": "F5",
"overlay_hotkey_code": 63,
"overlay_hotkey_mods": 5
```

`overlay_hotkey_mods` bir bit maskesidir (`1` Ctrl, `2` Alt, `4` Shift, `8` Super). Kod/değiştirici alanları yoksa daemon `overlay_hotkey` dizesini (ör. `"Shift+F2"`) ayrıştırmaya geri döner.

Hata ayıklama notları:

- Yukarıdakilerin tümü yalnızca `info` düzeyinde günlük kaydı tutar. Hem tepsi hem de daemon'ın kısayol izleyicisi bunu varsayılan olarak etkinleştirir, bu nedenle `journalctl --user -u 'app-omenspace\x2dtray@autostart.service'` çıktısı `Overlay hotkey detected, toggling overlay...` satırını ve `journalctl -u omen-space-daemon` çıktısı `HotkeyMonitor: overlay hotkey is now ...` ile `HotkeyMonitor: Detected Hotkey / Macro Key: overlay` satırlarını gösterir.
- HUD istek üzerine başlatılır. Arka planda onu çalışır durumda tutan hiçbir şey yoktur ve `--daemon` modu yoktur.
- Kısayolun (ve `omen-cli overlay toggle` komutunun) bir işe yaraması için tepsini çalışıyor olması gerekir; tepside dinleyici olmasa bile CLI `OK` bildirir.
- BIOS'ta *Action Keys Mode* etkinse F satırı parlaklık/medya tuşları gönderir ve gerçek bir `F2` üretmek için `Fn` tuşunu basılı tutmanız gerekir (`Fn+Shift+F2`).
