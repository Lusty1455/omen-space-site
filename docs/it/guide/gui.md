# Interfaccia grafica di OMEN Space (`omen-gui`)

Realizzata con **Rust**, **GTK4** e **Libadwaita**, `omen-gui` offre un centro di controllo desktop reattivo senza privilegi di root.

## Layout di navigazione (`main.rs`)

- **Schede hardware principali (barra laterale):**
  1. **Prestazioni** (`performance_control.rs` + `monitoring::build_telemetry_dock()`): profili Eco / Bilanciato / Prestazioni con icone SVG dedicate e pillole compatte di sincronizzazione energetica nell'intestazione (**System PM** / **Battery Eco** con rilevamento `TLP`/`auto-cpufreq`), ventole Auto / Max / Personalizzate / Preset / **+ Nuovo preset** / Delega all'EC, editor curve CPU e GPU a larghezza piena adattivo al tema e dock telemetria senza riquadri **CPU | GPU | Stato dispositivi** fissato in fondo alla viewport.
  2. **Alimentazione e batteria** (`undervolt.rs`, `undervolt_trial.rs`): **Limite di carica batteria** in alto (soglie di arresto/avvio con isteresi, protezione hold allo spegnimento, bypass una tantum al 100%), seguito dagli offset di tensione CPU (con conferma di prova di 60 s per offset elevati), RAPL `PL1`/`PL2` e tetto TCC.
  3. **Commutatore grafica** (`mux.rs`): schede delle modalità con controllo hardware (Advanced Optimus e Integrata compaiono solo se supportate dal BIOS), instradamento dei display collegati, stato passivo D3cold e testo per l'avvio con un clic di PRIME Offload.
  4. **Monitor di sistema** (`monitoring/`): selettore segmentato nell'intestazione **Hardware | Network** e barra di riepilogo live (**Potenza sistema**, **Profilo energetico**, **Modalità ventole** e throughput **Network** live). **Hardware** mostra pannelli telemetria unificati CPU e GPU con grafici ad area Cairo commutabili a 60 secondi **Potenza / Temp / Carico**, **Memoria e archiviazione**, **Batteria e alimentazione** e metadati firmware; **Network** ospita 3 pannelli indipendenti (telemetria velocità/latenza di rete di 3 minuti con ping `WatchNetwork` solo su host mappati, controlli Network Booster con divulgazione progressiva e copia di `omen-cli game-run`, e traffico/limiti per applicazione).
  5. **RGB Studio** (`keyboardrgb/` + `desktop_rgb_gui.rs`): tastiera interattiva alimentata dal daemon con rilevamento automatico del layout del sistema operativo (`EN / DE / TR-Q / IT / ES`), lightbar e painter delle zone desktop + preset di animazione.
  6. **Gestione profili** (`appprofiles.rs`): regole automatiche di prestazioni e ventole per applicazione (Wayland e X11).
  7. **Sicurezza** (`security.rs`): controlli della postura di sicurezza del sistema in sola lettura (Secure Boot, firma dei moduli MOK, TPM, kernel lockdown, mitigazioni CPU, BIOS/fwupd, LUKS, firewall), stato di autorizzazione Polkit e protezione undervolt, stato della sorgente degli aggiornamenti di proprietà di root, controlli privacy webcam/microfono, avvisi opt-in per USB BadUSB e nuovi listener TCP e cronologia modifiche con ricerca.
- **Voce fissa in fondo — Hub impostazioni unificato (`settings.rs`):**
  - Schede a pillola segmentate (**Generale | Aggiornamenti | Diagnostica**) che ospitano le preferenze dell'applicazione (`Generale`), gli aggiornamenti OTA + firmware `fwupd` (`updater/`) e i dump diagnostici GitHub con un clic (`debug_center.rs`).

## Ridimensionamento dell'interfaccia e localizzazione

- **Scala UI (`ui_scale.rs`):** `Ctrl+Shift+Plus` / `Minus` / `0` ridimensiona in modo pulito le lunghezze CSS `px` e `gtk-xft-dpi` tra `80%` e `200%`.
- **Localizzazione (`i18n/`):** **Inglese**, **Türkçe**, **Español**, **简体中文** e **Italiano** selezionabili a runtime.
