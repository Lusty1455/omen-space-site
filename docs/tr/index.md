---
layout: home
title: OMEN Space
titleTemplate: HP OMEN / Victus için Yerel Linux Donanım Kontrol Merkezi
description: HP OMEN, Victus ve Transcend dizüstü bilgisayarlar için OMEN Gaming Hub Linux alternatifi — yerel Rust + GTK4 ile fan denetimi, MUX anahtarı, RGB aydınlatma, undervolt ve pil koruma; ~3 MB daemon, sıfır Electron.

hero:
  name: OMEN Space
  text: Yerel Linux Donanım Kontrol Merkezi
  tagline: Windows OMEN Gaming Hub'ın yerel Rust + GTK4 alternatifi. ~3 MB daemon, sıfır Electron ve D-Bus üzerinden OMEN, Victus ve Transcend donanımları üzerinde tam kontrol.
  image:
    src: /images/omenspace.png
    alt: OMEN Space logosu
  actions:
    - theme: brand
      text: Kuruluma Başla
      link: /tr/guide/install
    - theme: alt
      text: GitHub'da Görüntüle
      link: https://github.com/omenspace/omen-space
    - theme: alt
      text: Desteklenen Modeller
      link: /tr/#boards
---

<div class="trust-strip" role="list" aria-label="Proje öne çıkanları">
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">⚖️</span><span>GPL-3.0 Açık Kaynak</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">💻</span><span>108 Model / 95 Doğrulanmış Anakart</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">🦀</span><span>~3 MB Rust Daemon</span></div>
  <div class="trust-strip__item" role="listitem"><span class="trust-strip__icon" aria-hidden="true">📦</span><span>Arch / Fedora / Ubuntu / NixOS</span></div>
</div>

<p class="hero-disclaimer">OMEN Space bağımsız bir açık kaynak projesidir (GPL-3.0); HP Inc. ile bağlantılı değildir ve HP Inc. tarafından desteklenmemektedir.</p>

## Ekran Görüntüleri {#gallery}

Yolunuzdan çekilmeyen yerel bir GTK4 + Libadwaita masaüstü kontrol merkezi. Performans ayarları, izleme, pil koruma, MUX geçişi, RGB Stüdyosu, profiller, ayarlar, Hızlı Kontrol HUD ve etkileşimli CLI görünümlerine göz atın.

<Gallery />

## Desteklenen Modeller {#boards}

OMEN Space, topluluk tarafından doğrulanmış bir veritabanında HP anakart kimliklerini donanım yeteneklerine eşler. Anakart kimliğine (örneğin `88F7` veya `8BC2`) ya da model adına göre anında arayın, ürün ailesine göre filtreleyin ve hangi özelliklerin desteklendiğini tek bakışta görün.

<BoardChecker />

## Kurulum {#install}

Sürüm kanalınızı veya paketleme yönteminizi seçin ve komutu kopyalayın. Tek satırlık kurulum betiği dağıtımınızı otomatik algılar, derleme bağımlılıklarını kurar, çalışma alanını derler ve `hp-wmi` & `hp-omen-extra` DKMS çekirdek modüllerini kaydeder. Manuel derleme, güncelleme ve kaldırma için [tam kurulum kılavuzuna](/tr/guide/install) bakın.

<InstallTabs />

## Özellikler {#features}

<div class="home-features-grid">
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">❄️</div>
    <h3>Performans ve Soğutma</h3>
    <p>Eco, Balanced ve Performance profilleri, özel CPU/GPU fan eğrileri ve toz temizleme.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🔋</div>
    <h3>Güç ve Pil</h3>
    <p>Şarj sınırlayıcı, RAPL PL1/PL2 limitleri, TCC Offset, undervolt ve GPU Dynamic Boost.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🎮</div>
    <h3>Grafik Seçici</h3>
    <p>Donanım doğrulamalı Hybrid, Discrete, Advanced Optimus ve Integrated MUX modları.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🌈</div>
    <h3>RGB Stüdyosu</h3>
    <p>4 bölge, lightbar ve tuş bazlı RGB; önayarlar, düzenler ve animasyonlar.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">📊</div>
    <h3>Sistem İzleme</h3>
    <p>Canlı grafikler, pil sağlığı, firmware bilgileri, ağ hızlandırıcı ve Hızlı Kontrol HUD.</p>
  </article>
  <article class="home-feature">
    <div class="home-feature__icon" aria-hidden="true">🛡️</div>
    <h3>Yerel Güvenlik</h3>
    <p>Gizlilik kilitleri, Polkit yetkilendirme, değişiklik geçmişi ve yerel Rust GTK4 daemon.</p>
  </article>
</div>
