---
title: Kurulum
---

# Kurulum

OMEN Space, kararlı ve canary sürümleri için tek satırlık bir kurulum betiği ile birlikte Ubuntu/Debian, Fedora, Arch Linux ve openSUSE için manuel derleme talimatları, Arch Linux `PKGBUILD` ve NixOS flakes sunar.

Kurulum betiği dağıtımınızı otomatik algılar, derleme bağımlılıklarını kurar, Rust çalışma alanını derler ve `hp-wmi` & `hp-omen-extra` DKMS çekirdek sürücülerini kaydeder (Secure Boot MOK otomatik imzalama dahil).

## Kararlı

Çoğu kullanıcı için önerilir. En son etiketlenmiş sürümü kurar:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable
```

## Canary

Doğrudan `main` dalındaki en son commit'leri takip eder. Daha hızlı güncellemeler ve ara sıra daha az test edilmiş değişiklikler bekleyin:

```bash
curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --canary
```

## Manuel Derleme

Ubuntu/Debian, Fedora, Arch ve openSUSE için. Kullanıcınızda `git`, kararlı bir Rust araç zinciri (`clippy` ve `rustfmt` ile `rustup`) ve gerekli derleme bağımlılıklarının kurulu olduğundan emin olun, ardından şunu çalıştırın:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
sudo ./setup.sh install
```

Yaygın derleme bağımlılıkları arasında `libgtk-4-dev`, `libadwaita-1-dev`, `libdbus-1-dev`, `libudev-dev`, `libhidapi-dev`, `pkg-config` ve DKMS sürücü derlemesi için Linux çekirdek başlıkları bulunur. Paket adları dağıtıma göre değişir.

## Arch Linux (PKGBUILD)

Paketi `makepkg` ile yerel olarak derleyip kurun:

```bash
git clone https://github.com/omenspace/omen-space.git
cd omen-space
makepkg -si
```

## NixOS (Flakes)

Yukarı akış flake'inden bildirimsel olarak kurun:

```bash
nix profile install github:omenspace/omen-space
```

Flake'i NixOS yapılandırmanıza girdi olarak da ekleyebilirsiniz. Flakes etkinleştirilmiş olmalıdır.

## Güncelleme ve Kaldırma

Mevcut bir kopyadan yeniden derleyip kurabilir veya her şeyi temizce kaldırabilirsiniz:

```bash
sudo ./setup.sh update      # En son değişiklikleri çek, yeniden derle ve kur
sudo ./setup.sh uninstall   # Daemon, arayüz ve DKMS modüllerini temizce kaldır
```

Sürüm kanalını değiştirmek için tek satırlık kurulumu `--stable` veya `--canary` ile yeniden çalıştırın. Kurulumdan sonra servisi ve telemetriyi şu komutla kontrol edin:

```bash
systemctl status omen-space-daemon
omen-cli system info
```
