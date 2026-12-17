# OMEN Space Resmi Web Sitesi ve Çevrimiçi Dokümantasyon Sitesi

<p>🌐 <a href="../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <strong>Türkçe</strong> · <a href="README.es.md">Español</a> · <a href="README.it.md">Italiano</a></p>

Bu depo, [OMEN Space](https://github.com/omenspace/omen-space) için **bağımsız resmi web sitesi / dokümantasyon sitesi** deposudur ve şu adreste yayınlanır: <https://omenspace.github.gv.uy>.

- Kullanıcılara ürün ana sayfası (özellikler, anakart destek sorgulama, arayüz önizlemeleri, tek satır kurulum komutları) ve çok dilli dokümantasyon (kurulum, mimari, backend, sürücü, GUI, CLI, sistem tepsisi, makro tuşlar, katkı rehberi) sunar.
- **Bilinçli olarak üst kaynak `omen-space` deposundan bağımsız tutulur**: statik site varlıkları, SEO yapılandırması ve çeviri metinleri üst kaynak ana depoya girmez; böylece web sitesi değişiklikleri üst kaynaktaki PR dallarını ve commit geçmişini kirletmez. Üst kaynağa ait herhangi bir kod değişikliği `omen-space` deposuna gönderilmelidir.

---

## 1. Teknoloji Yığını ve Dağıtım Mimarisi

| Bileşen | Açıklama |
| --- | --- |
| Dokümantasyon çatısı | VitePress (`package.json` içinde `latest`, kurulu sürüm 1.6.4); `cleanUrls: true` ile `.html` uzantısız statik sayfalar üretir |
| Ön yüz bileşenleri | Vue 3 (3.5.x) tek dosyalı bileşenler, `docs/.vitepress/theme/index.ts` üzerinden global olarak kaydedilir |
| Dağıtım platformu | Cloudflare Workers Static Assets (`wrangler` `latest`, kurulu sürüm 4.175.0) |
| Dağıtım yapılandırması | `wrangler.jsonc` |
| Önbellekleme ve yanıt başlıkları | `docs/public/_headers` (derlemeden sonra `dist/_headers` konumuna kopyalanır) |
| Tarayıcı yapılandırması | `docs/public/robots.txt` + derleme sırasında üretilen `sitemap.xml` |

### 1.1 Temel `wrangler.jsonc` ayarları

- `name`: `omen-space-site`
- `assets.directory`: `./docs/.vitepress/dist` (VitePress varsayılan çıktı dizini)
- `assets.not_found_handling`: `404-page` — eşleşmeyen yollar SPA geri dönüşü yerine derlenmiş `404.html` döndürür; böylece gerçek 404 anlamı korunur
- `routes`: `{ pattern: "omenspace.github.gv.uy", custom_domain: true }` — özel alan adını doğrudan bağlar; ek `routes`/zone elle yapılandırması gerekmez

### 1.2 `docs/public/_headers` önbellekleme stratejisi

```text
/assets/*   Cache-Control: public, max-age=31536000, immutable
/images/*   Cache-Control: public, max-age=31536000, immutable
```

İçerik karması içeren derleme çıktıları ve ekran görüntüsü varlıkları bir yıl boyunca değişmez (immutable) olarak önbelleklenir; HTML için güçlü önbellekleme tanımlanmaz, bu nedenle her dağıtımdan sonra sayfalar ve SEO etiketleri anında etkin olur.

---

## 2. Dizin Yapısına Genel Bakış

```text
.
├── package.json                  # npm betikleri ve devDependencies (vitepress / wrangler)
├── wrangler.jsonc                # Workers Static Assets dağıtım yapılandırması (dizin, 404, özel alan adı)
├── README.md                     # İngilizce README
├── readme/                       # Çeviri README dosyaları: README.zh-CN.md / README.tr.md / README.es.md / README.it.md
├── scripts/
│   └── verify-site.mjs           # 7 otomatik denetim kapısı (npm run verify)
└── docs/
    ├── index.md                  # İngilizce ana sayfa (Gallery / BoardChecker / InstallTabs dahil)
    ├── guide/                    # 10 İngilizce doküman (index / install / architecture / backend /
    │                             #   driver / gui / cli / tray / macro-keys / CONTRIBUTING)
    ├── boards/
    │   ├── [id].md               # Anakart ayrıntı sayfaları için dinamik şablon
    │   └── [id].paths.ts         # boardPaths.ts'i yeniden kullanarak tüm anakart rotalarını üretir
    ├── zh/ tr/ es/ it/           # 4 yerelleştirme dizini; yapı İngilizce ile birebir aynıdır
    │   ├── index.md
    │   ├── guide/ (10 doküman)
    │   └── boards/[id].md + [id].paths.ts
    ├── public/
    │   ├── _headers              # /assets/* ve /images/* için immutable önbellek başlıkları
    │   ├── robots.txt            # Allow: / + canlı alan adına işaret eden Sitemap
    │   └── images/               # Ekran görüntüleri (orijinal png + sıkıştırılmış webp) ve site simgesi omenspace-64.webp
    └── .vitepress/
        ├── config.mts            # Site / yerel ayar / SEO / gezinme-kenar çubuğu / JSON-LD yapılandırması
        ├── data/
        │   ├── boards.json       # Üst kaynaktan eşitlenen anakart destek verisi (models / verified_boards / wmaa_abort_prone_boards)
        │   └── boardPaths.ts     # boards.json'u okur ve product_id'ye göre tekilleştirerek anakart rotalarını üretir
        └── theme/
            ├── index.ts          # Varsayılan temayı genişletir ve 4 global bileşeni kaydeder
            ├── Layout.vue        # ThemeSwitcher'ı masaüstü gezinme çubuğuna ve mobil çekmeceye enjekte eder, #features çapasını ekler
            ├── custom.css        # İki grup anlamsal değişken üzerine kurulu açık/koyu tema stilleri
            └── components/
                ├── Gallery.vue        # Ana sayfa ekran görüntüsü galerisi (WebP + lightbox)
                ├── BoardChecker.vue   # Anakart destek sorgulama / filtreleme (boards.json okur)
                ├── InstallTabs.vue    # Kurulum yöntemi değiştirici (tek satır betik / kaynaktan derleme vb.)
                └── ThemeSwitcher.vue  # Açık / koyu / otomatik üç durumlu tema değiştirici
```

> Not: `docs/.vitepress/cache`, `docs/.vitepress/dist`, `node_modules` ve `.wrangler` `.gitignore` içinde listelenmiştir ve depoya işlenmez.

---

## 3. Temel Özellikler ve Mühendislik Ayrıntıları

### 3.1 Site genelinde 5 dilli yerelleştirme

- Diller ve yollar: English `/`, 简体中文 `/zh/`, Türkçe `/tr/`, Español `/es/`, Italiano `/it/`; `docs/.vitepress/config.mts` içindeki `LOCALES` tablosu `hreflang` / `lang` / `prefix` değerlerini merkezi olarak tanımlar.
- Dil kümesi üst kaynaktaki `omen-types/src/i18n.rs` ile hizada tutulur; böylece site ile masaüstü uygulamasının desteklediği diller birbirinden ayrışmaz.
- Ölçek: derleme çıktısında **596 statik HTML sayfa**; her dilde **10 doküman** (`docs/guide/*.md` ve 4 yerelleştirilmiş kopya); `docs/.vitepress/data/boards.json` içinde **108 benzersiz anakart kimliği** (`product_id` küçük harfe çevrilip tekilleştirilir) bulunur ve `boardPaths.ts` içindeki `getBoardPaths()` bunlardan **5 × 108 ayrı anakart ayrıntı sayfası** üretir.
- Dil değiştirirken sıfır 404: tüm dillerin yol kümeleri tamamen simetriktir; `hreflang` ve dil açılır menü bağlantıları doğrudan `prefix` ile oluşturulur, bu nedenle yalnızca bazı dillerde var olan sayfa bulunmaz.

### 3.2 Ana sayfa yapısı ve 4 özel bileşen

`docs/index.md`, dönüşüm odaklı bir bölüm sırası izler: **Hero + 2×2 eşit yükseklikte güven şeridi → `#gallery` (ekran görüntüsü galerisi) → `#boards` (desteklenen anakart hızlı sorgulama) → `#install` (tek satır kurulum) → `#features` (6 temel özellik kartı)** (`#features` çapa kimliği, `Layout.vue` tarafından bağlandıktan sonra `.VPHome .VPFeatures` öğesine eklenir).

- **`Gallery.vue`**: 9 temel arayüz ekran görüntüsünden oluşan etkileşimli galeri (`/images/*.webp` dosyalarını okur ve CLS'yi önlemek için açık `width`/`height` bildirir); sekme geçişi, sol/sağ oklar, klavyede `←`/`→` gezinme ve tıklayınca tam ekran Lightbox büyütme (`Esc` veya katmana tıklama kapatır) destekler; ortalanmış esnek sahne, `overlay.webp` gibi küçük görsellerin gerilip bozulmasını engeller.
- **`BoardChecker.vue`**: doğrudan `import boardsData from '../../data/boards.json'` yapar (108 model / 95 donanım doğrulanmış); anakart kimliği / model adı / aile ile filtreleme, `cat /sys/devices/virtual/dmi/id/board_name` sorgulama komutunu tek tıkla kopyalama, varsayılan olarak 12 kart gösterme ve tek tıkla tümünü açma (iç içe kaydırmayı ortadan kaldırır), `product_id` rozetini vurgulama ve aynı adlı modelleri ayırt etmek için iki satıra kısaltılmış `notes` özeti gösterme özelliklerine sahiptir; tıklama doğrudan anakart ayrıntı sayfasına gider ve boş durumda GitHub Issue başlığını otomatik doldurur (varsayılan `all` birleştirme hatası zaten giderilmiştir).
- **`InstallTabs.vue`**: `Stable` / `Canary` / `Arch Linux` / `NixOS` arasında tek tıkla geçiş ve kopyalama; komut blokları `white-space: pre; overflow-x: auto` kullanarak argümanların satır bölünmesini engeller; bir `Inspect install.sh` kaynak inceleme bağlantısı ve yerelleştirilmiş kurulum dokümanı bağlantısı içerir.
- **`ThemeSwitcher.vue`**: **Auto (07:00–18:59 açık / 19:00–06:59 koyu; her 60 saniyede ve sayfaya geri dönüldüğünde otomatik eşitlenir)** ile **elle açık / koyu** olmak üzere üç durumlu geçiş sunar; `localStorage` içindeki `omen-theme-mode` anahtarında saklanır ve nötr, düşük doygunlukta bir rozetle gösterilir; `Layout.vue` bunu hem `#nav-bar-content-after` hem de `#nav-screen-content-after` konumuna bağlar.
- **`custom.css`**: `:root` ve `.dark` için iki grup anlamsal değişken tanımlar (`--omen-switcher-bg`, `--omen-input-bg`, `--omen-footer-bg`, `--omen-panel-bg`, `--omen-stage-bg`) ve iki tema girişi görünmemesi için VitePress varsayılan değiştiricisini (`.VPNavBarAppearance` / `.VPNavScreenAppearance`) gizler; ayrıca `/boards/[id]` tabloları ile uzun metinleri yerel kaydırmaya sınırlayarak sayfa düzeyinde yatay kaydırma çubuğunu ortadan kaldırır.

### 3.3 SEO, görsel ve performans iyileştirmeleri

- **SEO**: `cleanUrls` temiz URL'ler üretir; `sitemap.xml`, VitePress tarafından `hostname: https://omenspace.github.gv.uy` ile oluşturulur; `robots.txt` site haritasına işaret eder; `transformHead()` her sayfa için dinamik olarak mutlak `https` `canonical` ve **6 `hreflang` kaydı** (`en` / `zh-CN` / `tr` / `es` / `it` / `x-default`) üretir; ana sayfalara ayrıca `SoftwareApplication` JSON-LD (`inLanguage` dahil) enjekte edilir.
- **Sosyal paylaşım**: site genelinde `og:type` / `og:site_name` / `og:title` / `og:description` / `og:image` / `og:url` ve `twitter:card=summary_large_image` etiketleri bulunur; `transformPageData()` her anakart sayfası için `boards.json` temelinde gerçek `model_name` başlığı ve yerelleştirilmiş açıklama yazar.
- **Sıfır FOUC tema**: `config.mts` içindeki `head` satır içi betiği ilk boyamadan önce `omen-theme-mode` değerini okur, `getHours()` ile otomatik zaman aralığını değerlendirir (19:00–07:00 gece sayılır), `classList.toggle('dark', ...)` çalıştırır ve `vitepress-theme-appearance` değerini eşitler.
- **Simgeler**: daha önce yazı tipi yedeklemesine dayanan `⌕` (arama) ve `⧉` (kopyala) karakterleri satır içi SVG ile değiştirildi; eksik glif kutuları ortadan kaldırıldı (bu kural denetim maddesi 7'de zorunlu kılınmıştır).
- **Görsel boyutu**:
  - Galeri ekran görüntülerinin tamamı WebP'ye dönüştürüldü: PNG toplamı yaklaşık 686 KB → WebP yaklaşık 307 KB (**-55.2%**).
  - Gezinme logosu `docs/public/images/omenspace-64.webp` olarak değiştirildi: 121 KB → 922 B (**-99.2%**).

---

## 4. Otomatik Denetim Kapıları (`npm run verify`)

`scripts/verify-site.mjs`, `docs/.vitepress/dist` dizinini doğrudan okur ve gerçek HTTP doğrulaması için gerektiğinde `vitepress preview --port 4173` sunucusunu başlatır; herhangi bir madde başarısız olursa `exit code 1` döner. Toplam 7 madde vardır:

| # | Denetim | Doğrulanan içerik |
| --- | --- | --- |
| 1 | 5-Locale Route Parity | Kök dildeki (İngilizce) `index.html`, `guide/*.html`, `boards/*.html` temel alınarak `zh/`, `tr/`, `es/`, `it/` altında aynı adlı rotaların bulunduğu tek tek doğrulanır |
| 2 | Internal Links & Assets | `<script>`/`<style>`/yorumlar çıkarıldıktan sonra tüm dahili `<a href>` bağlantılarının çözümlenebilir HTML'e, tüm `<img src>` kaynaklarının `dist` içindeki gerçek dosyalara işaret ettiği doğrulanır |
| 3 | Cross-Locale Leakage Audit | İngilizce olmayan sayfaların `<main>`/`<aside>`/`<header>` bölümlerinde dil değiştirici sınıf adları hariç tutularak `/guide`, `/boards` bağlantılarının geçerli dil önekini taşıması ve başka bir dile işaret etmemesi denetlenir |
| 4 | SEO, Canonical, Hreflang, JSON-LD, Sitemap, Robots, Headers | `sitemap.xml`, `robots.txt`, `_headers`, `404.html` dosyalarının varlığı; her sayfada boş olmayan `<title>` ve `meta description`; `canonical` değerinin mutlak https, `.html` içermeyen ve fazladan `//` olmayan biçimde olması; tam 6 `hreflang` kaydı (`en, zh-CN, tr, es, it, x-default`); 5 ana sayfanın tamamında çözümlenebilir `application/ld+json`; görünür metinde işlenmemiş `{{ }}` enterpolasyonu kalmaması |
| 5 | Live HTTP Preview Check | Yerel preview başlatılır ve 18 rota istenir (5 ana sayfa, 5 doküman sayfası, 5 `/boards/88f7` sayfası, `sitemap.xml`, `robots.txt` ve 404 dönmesi gereken bir yol); durum kodları ve `<html lang>` değerinin beklentiyle (`en-US`/`zh-CN`/`tr-TR`/`es-ES`/`it-IT`) uyumu doğrulanır |
| 6 | Dual-Theme & Time-Adaptive Switcher Audit | `custom.css` içindeki koyu arka plan hex değerlerinin (`0f0f13` vb.) `.dark` kapsamı dışına sızmadığı; 5 anlamsal değişkenin var olduğu; varsayılan VitePress tema değiştiricisinin gizlendiği; her HTML sayfasının satır içi tema betiğinin dört öğesini (`omen-theme-mode`, `getHours()`, `classList.toggle('dark')`, `vitepress-theme-appearance`) içerdiği; 5 ana sayfanın tamamının `omen-theme-switcher` ve mobil `omen-theme-switcher__seg` öğelerini oluşturduğu denetlenir |
| 7 | UI/UX Hygiene | Site HTML'i ve `docs/.vitepress/theme` kaynak kodu eksik glif karakterlerini `U+2315` (`⌕`) ve `U+29C9` (`⧉`) içeremez; anakart geri bildirim bağlantısı başlıklarında genel `all` filtre değeri (`request%3A%20all`) bulunamaz |

---

## 5. Günlük Bakım El Kitabı (SOP)

### 5.1 Sık kullanılan komutlar

| Komut | Amaç |
| --- | --- |
| `npm install` | Bağımlılıkları kurar (`vitepress`, `wrangler`) |
| `npm run dev` | Yerel geliştirme sunucusunu başlatır (`vitepress dev docs`) |
| `npm run build` | Statik siteyi `docs/.vitepress/dist` dizinine derler (`vitepress build docs`) |
| `npm run preview` | Derlenmiş çıktıyı yerelde önizler (`vitepress preview docs`) |
| `npm run verify` | `scripts/verify-site.mjs` içindeki 7 denetim maddesini çalıştırır (**önce `npm run build` gerekir**) |
| `npm run deploy` | Derler ve Cloudflare'e dağıtır (`vitepress build docs && wrangler deploy`) |

> Bu depoda şu anda **ayrı bir eşitleme/dönüştürme betiği yoktur** (`scripts/` altında yalnızca `verify-site.mjs` bulunur); üst kaynak veri eşitleme ve görsel sıkıştırma tek seferlik elle yapılan işlemlerdir ve aşağıda açıklanmıştır.

### 5.2 Üst kaynak verisini eşitleme ve sürüm güncellemeleri

1. **Anakart destek verisi `docs/.vitepress/data/boards.json`**
   - Bu dosyayı üst kaynaktaki `omen-space` deposunun anakart veri kaynağından eşitleyip üzerine yazın; üst düzey yapıyı `models` / `verified_boards` / `wmaa_abort_prone_boards` olarak koruyun.
   - Her `models` kaydı en az `product_id`, `model_name`, `model_year`, `family` alanlarını içermelidir (`boardPaths.ts` ve `config.mts` içindeki `BoardMeta` bu alanlara bağlıdır).
   - Üzerine yazdıktan sonra rota sayısı benzersiz `product_id` sayısını otomatik olarak izler; **elle sayfa eklemek gerekmez**. Derlemeden sonra denetim maddeleri 1 ve 2 ile 5 dilde anakart sayfalarının tam olduğunu doğrulayın.
2. **Release sürüm numarası**
   - Sürüm numarası, `docs/.vitepress/config.mts` içindeki her dilin `themeConfig.nav` bölümündeki `v2.8.2` kaydında sabit kodlanmıştır (toplam 6 yer: kök `themeConfig.nav` ve `locales.root/zh/tr/es/it` altındaki `themeConfig.nav`).
   - Bağlantıların tamamı `RELEASE = https://github.com/omenspace/omen-space/releases/latest` adresine işaret eder; genellikle yalnızca etiketteki sürüm metnini değiştirmek yeterlidir.
3. **Doküman içeriği**
   - İngilizce kaynak: `docs/guide/*.md`; çeviriler: `docs/{zh,tr,es,it}/guide/*.md` (her biri 10 dosya, dosya adları İngilizce ile aynı tutulur).
4. **Ekran görüntüleri ve görsel varlıkları**
   - Orijinal ve sıkıştırılmış dosyalar `docs/public/images/` içinde yer alır; adlandırma kuralı `xxx.png` (orijinal) + `xxx.webp` (sitede fiilen başvurulan) şeklindedir.
   - Yeni ekran görüntüsü eklerken: `.webp` sürümünü de sağlayın ve `docs/.vitepress/theme/components/Gallery.vue` içindeki görsel dizisine `src` ile birlikte açık `width`/`height` ekleyin (CLS'yi önlemek için).
   - Gezinme logosu `docs/public/images/omenspace-64.webp` dosyasıdır ve `config.mts` içindeki `themeConfig.logo` tarafından başvurulur.
5. **Rota ekleme/silme sonrasında**
   - Yeni bir doküman sayfası eklenirse: `config.mts` içindeki ilgili dilin `sidebar` tanımını (`guideSidebarEn/Zh/Tr/Es/It`) güncelleyin ve 5 dilde aynı adlı dosyaları tamamlayın.
   - Tamamlandıktan sonra sırayla `npm run build` → `npm run verify` → `npm run deploy` komutlarını çalıştırın.

### 5.3 Çok dilli dokümanları düzenleme notları

- **Dosya adları 5 dilde kesinlikle eşit olmalıdır**: İngilizce `docs/guide/foo.md` ekleniyorsa aynı anda `docs/zh/guide/foo.md`, `docs/tr/guide/foo.md`, `docs/es/guide/foo.md` ve `docs/it/guide/foo.md` da eklenmelidir; aksi hâlde denetim maddesi 1 (5-Locale Route Parity) başarısız olur.
- **Dahili bağlantılar geçerli dil önekini taşımalıdır**: `zh` dokümanında `/zh/guide/xxx` yazın; `/guide/xxx` veya `/tr/guide/xxx` yazmayın; aksi hâlde denetim maddesi 3 (diller arası sızıntı) başarısız olur. Dil değiştirici alanı bu kuralın dışındadır.
- **Bağlantılar ve görseller var olmayan hedeflere işaret etmemelidir**: `cleanUrls` altında bağlantıları `/zh/guide/install` (`.html` olmadan) biçiminde yazın; görselleri `/images/xxx.webp` olarak başvurun ve dosyanın `docs/public/images/` içinde bulunduğundan emin olun; aksi hâlde denetim maddesi 2 başarısız olur.
- **Frontmatter ve başlıkları koruyun**: Her sayfada boş olmayan `title` ve `description` bulunmalıdır (veya anakart sayfaları için `transformPageData()` tarafından üretilmelidir); aksi hâlde denetim maddesi 4 başarısız olur. `boards/[id].md` içinde başlığı sabit kodlamayın; `boards.json` tarafından yönlendirilmesine izin verin.
- **Çıplak `{{ }}` kullanmaktan kaçının**: Metinde Vue enterpolasyon sözdizimini göstermek istiyorsanız bunu kod bloğu veya `<pre>`/`<code>` içine alın; aksi hâlde denetim maddesi 4 bunu işlenmemiş enterpolasyon sızıntısı olarak değerlendirir.
- **Eksik glif simgeleri kullanmayın**: Arama/kopyalama simgeleri için satır içi SVG kullanın; `⌕` (U+2315) ve `⧉` (U+29C9) karakterlerini kullanmayın.
- **Koyu renk değerleri yalnızca `.dark` kapsamında yazılmalıdır**: Yeni stil değişkeni eklerken `custom.css` içindeki mevcut `--omen-*` anlamsal değişkenlerini yeniden kullanın; koyu arka plan hex değerlerini açık tema kurallarına yazmayın; aksi hâlde denetim maddesi 6 başarısız olur.
- **Anakart geri bildirim bağlantıları**: Filtre değeri Issue başlığında genel `all` değerine birleştirilmemelidir (denetim maddesi 7).

### 5.4 Bakım kırmızı çizgileri

- Bu depoya (`wrangler.jsonc`, `config.mts`, `docs/` altındaki herhangi bir dosya, README veya commit mesajları dahil) **kesinlikle** API token, Cloudflare API anahtarı, hesap kimliği, e-posta şifresi gibi hiçbir gizli bilgi yazılmamalıdır; dağıtım kimlik bilgileri yalnızca yerel ortam değişkenleri veya `wrangler login` ile sağlanır.
- Site kodunu, çeviri metinlerini, SEO yapılandırmasını veya statik varlıkları **kesinlikle** üst kaynaktaki `omen-space` deposuna göndermeyin; böylece üst kaynak PR dalları kirlenmez. Üst kaynağa ait kod değişiklikleri de aynı şekilde `omen-space` deposuna gönderilmelidir.
- `docs/public/_headers` önbellekleme stratejisini değiştirirken dikkatli olun: `immutable` yalnızca karma içeren `/assets/*` ve değişmeyen `/images/*` için kullanılmalı, HTML için güçlü önbellekleme tanımlanmamalıdır.
- Her sürümden önce `npm run build && npm run verify` ile 7 denetimin tamamı geçilmeli, ardından `npm run deploy` çalıştırılmalıdır.
