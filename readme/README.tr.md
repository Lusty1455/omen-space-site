# OMEN Space Resmî Web Sitesi ve Dokümantasyon Sitesi

🌐 [English](../README.md) · [简体中文](./README.zh-CN.md) · **Türkçe** · [Español](./README.es.md) · [Italiano](./README.it.md)

Bu depo, [OMEN Space](https://github.com/omenspace/omen-space) için **bağımsız resmî web sitesi ve dokümantasyon sitesidir** ve <https://omenspace.github.gv.uy> adresinde yayınlanır.

Üst kaynak `omen-space` deposundan bilinçli olarak ayrı tutulur: statik site varlıkları, SEO yapılandırması ve çeviri metinleri üst depoya hiçbir zaman girmez. Uygulama, sürücü, GUI, CLI veya donanımla ilgili değişiklikler üst depoya gönderilmelidir.

## Öne Çıkan Özellikler

- **Tam 5 dil eşliği**: Basitleştirilmiş Çince, İngilizce, Türkçe, İspanyolca ve İtalyanca sürümler aynı sayfa yapısını ve gezinmeyi paylaşır.
- **Anakart destek denetleyicisi**: üst kaynaktaki `boards.json` verisiyle doğrulanmış uyumlu anakartları model ve anakart kimliğine göre anında filtreler.
- **Çok kanallı kurulum sekmeleri**: AUR, Debian paketi ve kaynak derleme adımları arasında geçiş yapar, komutlar tek tıkla kopyalanır.
- **Zamana duyarlı tema**: yerel saate göre açık veya koyu temayı otomatik seçer ve ilk boyamadan önce uygulanarak titremeyi önler.

## Teknoloji Yığını

| Bileşen | Açıklama |
| --- | --- |
| Dokümantasyon çatısı | VitePress (`cleanUrls: true`, `.html` uzantısız statik sayfalar) |
| Ön yüz bileşenleri | `docs/.vitepress/theme/index.ts` üzerinden kaydedilen Vue 3 tek dosyalı bileşenler |
| Dağıtım platformu | Cloudflare Workers Static Assets (`wrangler.jsonc`) |
| Önbellekleme | `docs/public/_headers`, `/assets/*` ve `/images/*` için bir yıllık değişmez önbellek sunar |

## Yerel Geliştirme

```bash
npm install      # bağımlılıkları kur
npm run dev      # yerel geliştirme sunucusunu başlat
npm run build    # üretim çıktısını docs/.vitepress/dist içine oluştur
npm run preview  # derlenmiş siteyi yerelde önizle
npm run verify   # 7 otomatik site denetimini çalıştır
npm run sync     # üst kaynak anakart verisi ve sürüm bilgisini eşitle
```

## Katkı ve Bakım

- Katkı rehberi (dizin kuralları, dokümantasyon standartları, commit öncesi kontroller): [CONTRIBUTING.md](../CONTRIBUTING.md)
- Bakım rehberi (komutlar, dağıtım ve önbellek, üst kaynak eşitleme, sürüm akışı): [MAINTAINING.md](../MAINTAINING.md)
