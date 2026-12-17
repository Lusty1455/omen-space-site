# Contribuire a OMEN Space

Grazie per contribuire a **OMEN Space**! Dalle segnalazioni di verifica delle schede agli aggiornamenti dei driver del kernel fino alla rifinitura dell'interfaccia, le pull request sono benvenute.

## Ambiente di sviluppo

1. **Prerequisiti:**
   - Toolchain Rust stabile (`rustup` con `clippy` e `rustfmt`)
   - `libgtk-4-dev`, `libadwaita-1-dev`, `libdbus-1-dev`, `libudev-dev`, `libhidapi-dev`, `pkg-config`
   - Header del kernel Linux (se modifichi `driver/`)

2. **Build, test e lint locali:**
   ```bash
   cargo fmt --all -- --check
   cargo check --workspace --locked
   cargo test --workspace
   cargo clippy --workspace --all-targets -- -D warnings
   ```
   (Per modifiche ai driver del kernel, compila anche i moduli con `make -C driver` e controlla `git status` dopo `make -C driver clean`.)

## Regole architetturali

1. **Separazione dei privilegi ([SECURITY.md](https://github.com/omenspace/omen-space/blob/main/SECURITY.md)):**
   - `omen-gui`, `omen-cli`, `omen-tray` e `omen-overlay` non devono **mai** richiedere `sudo`.
   - Tutto l'I/O hardware (`/sys/`, `/dev/hidraw*`, MSR, EC) appartiene rigorosamente a `omen-space-daemon` o `driver/` e deve validare/clampare gli input.
2. **D-Bus e gating hardware:**
   - Controlla `data/org.hp.omen.conf` quando aggiungi interfacce D-Bus.
   - Gestisci con garbo le funzionalità opzionali di BIOS/hardware (`gpu_mux_supported_modes`, `battery_charge_mode`, PID Per-Key) così che i portatili non supportati non mostrino mai controlli non funzionanti.
3. **Non bloccare mai il thread principale di GTK:**
   - Invia il lavoro D-Bus/processi tramite `glib::spawn_future_local` + gli handle del runtime `tokio` invece di bloccare i thread GTK.
4. **Localizzazione:**
   - Aggiorna le stringhe **EN**, **TR**, **ES**, **IT** e **ZH** in `src/omen-gui/src/i18n/{en,tr,es,it,zh}.rs`, eseguendo l'escape di `&` letterale come `&amp;` per le righe/gruppi Adwaita con markup.

## Invio di una pull request

Segui `.github/PULL_REQUEST_TEMPLATE.md` e consulta [CODE_REVIEW_GUIDE.md](https://github.com/omenspace/omen-space/blob/main/CODE_REVIEW_GUIDE.md) prima di aprire una PR verso `main`.
