---
title: Makro Tuşlar
---

# P1–P6 Donanım Makro Tuşları (Deneysel)

<p align="center">
  <img src="/images/macro-keys.png" width="90%" alt="OMEN Space — P1–P6 Hardware Macro Keys Editor" />
</p>

OMEN Space, Embedded Controller (EC) `0x20008` WMI makro tablosunu (`CommandType 0x0F` / `0x17`) sunan HP OMEN dizüstü bilgisayarlarda donanım destekli **P1–P6** makro tuşu başlatma, canlı kayıt ve 5 katmanlı programlamayı destekler.

> **Deneysel Durum**: Doğrulanmamış kartlar, P1–P6 donanımı olmayan veya farklı ürün yazılımı düzenine sahip dizüstü bilgisayarların tamamen güvende kalması için varsayılan olarak bilinçli biçimde dokunulmaz bırakılır. Doğrulanmış kartlar otomatik olarak çalışır; aday kartlar tek bir modül parametresiyle güvenle etkinleştirilebilir.

---

## Desteklenen ve Öncelikli Aday Modeller

### 1. Doğrulanmış (Otomatik Etkin)

| Seri | Temsili Modeller | Doğrulanmış Kart Kimlikleri | Notlar |
| --- | --- | --- | --- |
| **OMEN 17-ck0xxx** (2021, 11. Nesil Intel / Cybug) | `17-ck0xxx`, `17t-ck000` | `88F7` | Tam 5 katmanlı donanım makro tablosu (`OFDA`), askıya alma/geri dönme kurtarma ve varsayılan `F13`–`F18` eşlemesi doğrulandı. |
| **OMEN 17-cm2xxx** (2023, 13. Nesil Intel) | `17-cm2xxx` | `8BB0` | Issue #537'de doğrulandı (BIOS `F.16`); fiziksel P1–P6 tuşları ve aynı `OFDA` makro tablosu doğrulandı. |

### 2. Öncelikli Adaylar (Yüksek Olasılık — Katılım Bayrağıyla Test Edin)

Bu modeller, Windows'ta OMEN Command Center / OMEN Gaming Hub tarafından yönetilen fiziksel sol sütun P1–P6 tuşlarıyla birlikte gelir ve aynı WMI (`0x20008`) + EC + `atkbd` mimarisini paylaşır. Topluluk doğrulaması için en yüksek önceliğe sahiptirler:

| Öncelik | Seri | Temsili Modeller | Örnek Kart Kimlikleri | Notlar |
| --- | --- | --- | --- | --- |
| **Tier 1 (En Yüksek)** | **OMEN 17-ck0xxx** (diğer varyantlar) | `17-ck0010nr`, `17t-ck000` | Diğer `17-ck0` kartları | `88F7` ile aynı kasa ve ürün yazılımı nesli. |
| **Tier 1 (En Yüksek)** | **OMEN 17-ck1xxx** (2022, 12. Nesil Intel) | `17-ck1021nr`, `17t-ck100` | `8A17`, `8A18` | Aynı `17-ck` kasası. Tuş başına RGB (`0461:4E9A`) aydınlatma için USB HID kullanırken P1–P6 makroları hâlâ EC/WMI kullanır. |
| **Tier 1 (En Yüksek)** | **OMEN 17-cm2xxx** (diğer varyantlar) | `17-cm2010nr`, `17t-cm200` | Diğer `17-cm2` kartları | `8BB0` ile aynı kasa ve ürün yazılımı nesli (Issue #537'de doğrulandı). |
| **Tier 2 (Yüksek)** | **OMEN 17-ck2xxx** (2023, 13. Nesil Intel) | `17-ck2039TX`, `17t-ck200` | `17-ck2` kartları | Fiziksel P1–P6 korunmuş; lütfen BIOS'un hâlâ `0x20008 / 0x0F / 0x17` kabul edip etmediğini doğrulayın. |
| **Tier 2 (Yüksek)** | **OMEN 17-cb0xxx / 1xxx** (2019–2020) | `17-cb0020nr`, `17-cb1070nr`, `17t-cb100` | `8603` | OMEN Command Center / Gaming Hub kullanır; varsayılan tarama kodları ve `OFDA` katman sırası onaylanmalıdır. |
| **Tier 2 (Yüksek)** | **OMEN X 2S 15-dg0xxx** (2019, Çift Ekran) | `15-dg0010nr`, `15-dg0005TX` | `15-dg0` kartları | OMEN Command Center / Gaming Hub tarafından yönetilir; katılım bayrağıyla doğrulama gerekir. |
| **Tier 2 (Yüksek)** | **OMEN 17-an0xxx / 1xxx** (2017–2018) | `17-an012dx`, `17-an120nr`, `17t-an000` | `17-an` kartları | Daha eski Command Center nesli; varsayılan tarama kodlarının ve yuva sınırlarının eşleşip eşleşmediğini kontrol edin. |
| **Tier 2 (Yüksek)** | **OMEN X 17-ap0xxx** (2017) | `17-ap010nr`, `17-ap020nr`, `17t-ap000` | `17-ap` kartları | Sol P1–P6 sütununa sahip erken amiral gemisi kasa; katılım bayrağıyla doğrulama gerekir. |

### 3. Farklı Protokol / Topluluk Uyarlaması Gerekli

Bu modeller ya farklı bir temel protokol kullanır ya da fiziksel bir P1–P6 sütunu içermez; bu nedenle mevcut `0x20008` WMI makro tablosunu kutudan çıktığı gibi doğrudan yeniden kullanamazlar:

- **Orijinal OMEN 15-5000 / 5100 / 5200 (2014–2015)**: Modern `0x20008` WMI makro tablosu yerine eski bağımsız *HP OMEN Control* uygulamasını kullanır.
- **Harici OMEN USB Klavyeler** (ör. SteelSeries sürümleri, OMEN Sequencer / Spacer): Dizüstü EC/WMI yolu yerine harici USB HID ürün yazılımı tarafından yönetilir.
- **Fiziksel P1–P6 sütunu olmayan modeller**: `OMEN 17-db`, modern `OMEN 15/16` ve `Victus` dizüstü bilgisayarlar.

> **Bunlardan birinde veya listelenmeyen başka bir modelde fiziksel P1–P6 tuşlarınız var mı?** Kendiniz uyarlamayı denemeye çok hoş geldiniz (PR'lar memnuniyetle karşılanır) veya **Submit Macro Report** üzerinden ek günlüklerle (`dmesg | grep -i hp_wmi`, `evtest` / `lsusb` çıktısı veya ACPI ayrıntıları) bir rapor açın; desteği birlikte araştırmayı deneyebiliriz.

---

## Makro Tuşlarını Kullanma (Desteklenen Cihazlar)

### 1. Aynı Anda Etkin Beş Tetikleyici Katmanı

Manuel geçiş gerektiren yazılım profillerinin aksine, **5 katmanın tümü (toplam 30 yuva)** dizüstü EC'ye yazılır ve aynı anda etkin kalır:

| GUI'deki Sekme | Fiziksel Tetikleyici | Varsayılan Çıktı |
| --- | --- | --- |
| **Doğrudan** | `P1`–`P6` tuşlarına doğrudan basın | `F13`–`F18` |
| **Ctrl + P** | `Ctrl` tuşunu basılı tutup `P1`–`P6` tuşlarına basın | Ürün yazılımı varsayılanı |
| **Shift + P** | `Shift` tuşunu basılı tutup `P1`–`P6` tuşlarına basın | Ürün yazılımı varsayılanı |
| **Alt + P** | `Alt` tuşunu basılı tutup `P1`–`P6` tuşlarına basın | Ürün yazılımı varsayılanı |
| **Ekstra** | Donanım ekstra katmanı (EC tarafından yayılırsa) | Ürün yazılımı varsayılanı |

> `Ctrl/Shift/Alt + P` için özel bir makro bağlandığında EC, kaydettiğiniz tuş vuruşunu yeniden oynatmadan önce basılı değiştiriciyi otomatik olarak serbest bırakır.

### 2. Kısayolları ve Dizileri Kaydetme

1. OMEN Space'te **Macro Keys** bölümünü açın.
2. Tetikleyici katman sekmesini (`Direct`, `Ctrl + P`, `Shift + P`, `Alt + P` veya `Extra`) seçin ve herhangi bir `P1`–`P6` satırındaki **Kaydet** düğmesine tıklayın.
3. Bir mod seçin:
   - **Kısayol (Akort)**: Değiştiriciler + tek tuşu yakalar (ör. `Alt + Super + V` veya `Super + F3`).
   - **Dizi**: Her tuş basımını ve bırakılmasını sırayla kaydeder.
4. **Wayland Genel Kısayol İpucu**: Besteleyiciniz (Niri, GNOME, KDE, Hyprland) kayıt sırasında `Super + Alt + V` gibi bir sistem kısayolunu yakalarsa, önce kaydedici penceresindeki **Ctrl / Shift / Alt / Super** düğmelerini değiştirin, ardından yalnızca ana tuşa (`V`) basın.
5. **Özel ve Medya Tuşları**: Düzen/IME girişimi olmadan `Pause`, `PrintScreen`, `Play/Pause`, `Mute`, `Volume Up/Down`, `Prev/Next` veya ok tuşlarını temiz şekilde eklemek için **Hızlı özel tuş** açılır menüsünü kullanın.
6. Tabloyu `/sys/devices/platform/hp-wmi/macro_table` adresine yazmak ve `/etc/omen-space/macros.json` dosyasına kalıcı olarak kaydetmek için **Save & Apply** düğmesine tıklayın.

### 3. Kalıcılık, Askıya Alma/Geri Dönme ve Yedekleme

- **Yeniden Başlatma ve Askıya Alma/Geri Dönme**: `omen-space-daemon` önyüklemede `/etc/omen-space/macros.json` dosyasını otomatik olarak geri yükler ve `hp-wmi` askıya alma/geri dönmeden sonra önbelleğe alınmış makro tablosunu yeniden oynatır.
- **Yedekleme ve Geri Yükleme**: Makro bağlamaları **Settings → Backup & Restore** (`Export` / `Import`) içine dahildir. Desteklenmeyen makinelerde içe aktarılan makro bölümleri güvenle atlanır.
- **Sıfırlama**: Tek bir tuş için **Clear** veya ürün yazılımı varsayılanlarına (`F13`–`F18`) dönmek için **Reset All** kullanın.

---

## Öncelikli Bir Aday Modelde Test Etme (3 Adım)

Dizüstü bilgisayarınız yukarıdaki **Priority Candidates** listesindeyse ve **Macro Keys** bölümünde Hardware Detection ekranını gösteriyorsa:

1. **Katılım bayrağı sondasını geçici olarak etkinleştirin** (modprobe yapılandırması eklemediğiniz sürece yeniden başlatmada kalıcı olmaz):
   ```bash
   sudo modprobe -r hp_omen_extra hp_wmi && sudo modprobe hp_wmi force_macro_keys=1 && sudo modprobe hp_omen_extra
   ```
2. **Yeniden kontrol edin ve test edin**:
   - **Macro Keys** sayfasında **Re-check** düğmesine tıklayın (veya **Live Key Detection** izlerken `P1`–`P6` tuşlarına basın).
   - `/sys/devices/platform/hp-wmi/macro_table` ortaya çıkarsa düzenleyici otomatik olarak yüklenir. `P1` üzerinde basit bir kısayol kaydetmeyi ve basmayı deneyin.
3. **Donanım raporunuzu gönderin**; böylece kart kimliğiniz doğrulanmış izin listesine eklenebilir:
   - **Macro Keys** sayfasında **Submit Macro Report** düğmesine tıklayın (veya **Settings → Debug Center → Macro Keys Hardware Diagnostics**).
   - `P1`–`P6` tuşlarının Direct ve `Ctrl`/`Shift`/`Alt` katmanlarında çalışıp çalışmadığını belirtin ve bir şey farklı davranıyorsa ilgili `dmesg | grep -i hp_wmi` çıktısını ekleyin.

---

## Referans Donanım Doğrulaması (`88F7`)

**OMEN by HP Laptop 17-ck0xxx** (Kart `88F7`, BIOS `F.50`, Arch Linux, Wayland/Niri) üzerinde uçtan uca doğrulandı:

- **Çekirdek sürücüsü (`hp-wmi`)**: Önyükleme/yeniden yüklemede sıfır `AE_AML_BUFFER_LIMIT` hatası; `/sys/devices/platform/hp-wmi/macro_table` (4096 bayt) kart denetimi veya `hp_wmi.force_macro_keys=1` altında açığa çıkar; `systemctl suspend` geri dönüşünden sonra tam tablo yeniden oynatılır.
- **Varsayılan eşleme ve D-Bus**: `evtest`, sıfır takılı tuşla eşleştirilmiş `KEY_F13`–`KEY_F18` olaylarını doğruladı; `dbus-monitor`, askıya alma/geri dönmeden önce ve sonra `org.hp.omen.Platform.MacroKeyPressed("p1".."p6")` sinyallerini doğruladı.
- **Özel donanım makroları**: 5 eşzamanlı etkin tetikleyici katmanının tamamında (`Direct`, `Ctrl + P`, `Shift + P`, `Alt + P`, `Extra`) paketlenmiş uzunluk önekli `OFDA` tablo kodlaması, Wayland genel kısayol kaydı (`Alt + Super + V`, `Super + F3`, `Alt + Super + A`), `/etc/omen-space/macros.json` otomatik geri yükleme ve `Settings → Backup & Restore` dışa/içe aktarma doğrulandı.

---

## SSS

- **P1–P6 üzerinde tuş başına RGB'yi denetleyebilir miyim?**
  - 4 bölgeli RGB klavyelerde (ör. `88F7`, `gm2b=0x02`), P1–P6 fiziksel olarak sol arka ışık bölgesini paylaşır ve tek tek adreslenemez.
  - Tuş Başına RGB modellerde (ör. Primax `0461:4E9A`), donanımda ayrı LED yuvaları vardır ve bu WMI makro özelliğinden ayrı olarak izlenir.
- **Uygulama içi öğreticiyi nasıl yeniden oynatabilirim?**
  - **Macro Keys** sayfasının sağ üstündeki **Guide** düğmesine istediğiniz zaman tıklayın.
