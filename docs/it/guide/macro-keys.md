# Tasti macro hardware P1–P6 (sperimentale)

<p align="center">
  <img src="/images/macro-keys.png" width="90%" alt="OMEN Space — Editor dei tasti macro hardware P1–P6" />
</p>

OMEN Space supporta l'inizializzazione, la registrazione live e la programmazione a 5 livelli dei tasti macro hardware **P1–P6** sui portatili HP OMEN il cui Embedded Controller (EC) espone la tabella macro WMI `0x20008` (`CommandType 0x0F` / `0x17`).

> **Stato sperimentale**: le schede non verificate vengono intenzionalmente lasciate intatte per impostazione predefinita, così i portatili senza hardware P1–P6 o con layout firmware diversi restano completamente al sicuro. Le schede verificate funzionano automaticamente; le schede candidate possono aderire in sicurezza con un singolo parametro del modulo.

---

## Modelli supportati e candidati prioritari

### 1. Verificati (abilitati automaticamente)

| Serie | Modelli rappresentativi | ID scheda verificati | Note |
| --- | --- | --- | --- |
| **OMEN 17-ck0xxx** (2021, Intel 11ª Gen / Cybug) | `17-ck0xxx`, `17t-ck000` | `88F7` | Tabella macro hardware completa a 5 livelli (`OFDA`), ripristino dopo sospensione/ripresa e mapping predefinito `F13`–`F18` verificati. |
| **OMEN 17-cm2xxx** (2023, Intel 13ª Gen) | `17-cm2xxx` | `8BB0` | Verificato nell'Issue #537 (BIOS `F.16`); tasti fisici P1–P6 e la stessa tabella macro `OFDA` verificati. |

### 2. Candidati prioritari (alta probabilità — testare con il flag di opt-in)

Questi modelli sono dotati di tasti fisici P1–P6 nella colonna sinistra, gestiti da OMEN Command Center / OMEN Gaming Hub su Windows, e condividono la stessa architettura WMI (`0x20008`) + EC + `atkbd`. Sono la massima priorità per la verifica da parte della community:

| Priorità | Serie | Modelli rappresentativi | Esempi di ID scheda | Note |
| --- | --- | --- | --- | --- |
| **Livello 1 (massima)** | **OMEN 17-ck0xxx** (altre varianti) | `17-ck0010nr`, `17t-ck000` | Altre schede `17-ck0` | Stesso chassis e generazione firmware di `88F7`. |
| **Livello 1 (massima)** | **OMEN 17-ck1xxx** (2022, Intel 12ª Gen) | `17-ck1021nr`, `17t-ck100` | `8A17`, `8A18` | Stesso chassis `17-ck`. RGB per tasto (`0461:4E9A`) usa USB HID per l'illuminazione, mentre le macro P1–P6 usano ancora EC/WMI. |
| **Livello 1 (massima)** | **OMEN 17-cm2xxx** (altre varianti) | `17-cm2010nr`, `17t-cm200` | Altre schede `17-cm2` | Stesso chassis e generazione firmware di `8BB0` (verificato nell'Issue #537). |
| **Livello 2 (alta)** | **OMEN 17-ck2xxx** (2023, Intel 13ª Gen) | `17-ck2039TX`, `17t-ck200` | Schede `17-ck2` | P1–P6 fisici mantenuti; verifica se il BIOS accetta ancora `0x20008 / 0x0F / 0x17`. |
| **Livello 2 (alta)** | **OMEN 17-cb0xxx / 1xxx** (2019–2020) | `17-cb0020nr`, `17-cb1070nr`, `17t-cb100` | `8603` | Usa OMEN Command Center / Gaming Hub; scancode predefiniti e ordine dei livelli `OFDA` da confermare. |
| **Livello 2 (alta)** | **OMEN X 2S 15-dg0xxx** (2019, doppio schermo) | `15-dg0010nr`, `15-dg0005TX` | Schede `15-dg0` | Gestito da OMEN Command Center / Gaming Hub; richiede verifica con opt-in. |
| **Livello 2 (alta)** | **OMEN 17-an0xxx / 1xxx** (2017–2018) | `17-an012dx`, `17-an120nr`, `17t-an000` | Schede `17-an` | Generazione precedente di Command Center; verifica se scancode predefiniti e limiti degli slot corrispondono. |
| **Livello 2 (alta)** | **OMEN X 17-ap0xxx** (2017) | `17-ap010nr`, `17-ap020nr`, `17t-ap000` | Schede `17-ap` | Primo chassis di punta con colonna P1–P6 a sinistra; richiede verifica con opt-in. |

### 3. Protocollo diverso / adattamento community necessario

Questi modelli usano un protocollo sottostante diverso o non includono una colonna fisica P1–P6, quindi non possono riutilizzare direttamente la tabella macro WMI `0x20008` attuale così com'è:

- **OMEN 15-5000 / 5100 / 5200 originali (2014–2015)**: usano il legacy *HP OMEN Control* autonomo anziché la moderna tabella macro WMI `0x20008`.
- **Tastiere USB OMEN esterne** (es. edizioni SteelSeries, OMEN Sequencer / Spacer): gestite dal firmware USB HID esterno anziché dal percorso EC/WMI del portatile.
- **Modelli senza colonna fisica P1–P6**: `OMEN 17-db`, `OMEN 15/16` moderni e portatili `Victus`.

> **Hai tasti fisici P1–P6 su uno di questi modelli o su un altro modello non elencato?** Sei il benvenuto se vuoi sperimentare l'adattamento da solo (le PR sono benvenute), oppure puoi aprire una segnalazione tramite **Submit Macro Report** con log aggiuntivi (`dmesg | grep -i hp_wmi`, output di `evtest` / `lsusb` o dettagli ACPI) così possiamo provare a indagare insieme il supporto.

---

## Uso dei tasti macro (dispositivi supportati)

### 1. Cinque livelli di trigger attivi simultaneamente

A differenza dei profili software che richiedono un cambio manuale, tutti i **5 livelli (30 slot in totale)** vengono scritti nell'EC del portatile e restano attivi contemporaneamente:

| Scheda nella GUI | Trigger fisico | Output predefinito |
| --- | --- | --- |
| **Direct** | Premi `P1`–`P6` direttamente | `F13`–`F18` |
| **Ctrl + P** | Tieni premuto `Ctrl` + premi `P1`–`P6` | Predefinito del firmware |
| **Shift + P** | Tieni premuto `Shift` + premi `P1`–`P6` | Predefinito del firmware |
| **Alt + P** | Tieni premuto `Alt` + premi `P1`–`P6` | Predefinito del firmware |
| **Extra** | Livello extra hardware (se emesso dall'EC) | Predefinito del firmware |

> Quando una macro personalizzata è associata a `Ctrl/Shift/Alt + P`, l'EC rilascia automaticamente il modificatore tenuto premuto prima di riprodurre la sequenza di tasti registrata.

### 2. Registrazione di scorciatoie e sequenze

1. Apri **Macro Keys** in OMEN Space.
2. Seleziona la scheda del livello di trigger (`Direct`, `Ctrl + P`, `Shift + P`, `Alt + P` o `Extra`) e fai clic su **Record** su qualsiasi riga `P1`–`P6`.
3. Scegli una modalità:
   - **Shortcut (Chord)**: cattura modificatori + un tasto (ad esempio `Alt + Super + V` o `Super + F3`).
   - **Sequence**: registra ogni pressione e rilascio di tasto in ordine.
4. **Suggerimento per le scorciatoie globali Wayland**: se il compositor (Niri, GNOME, KDE, Hyprland) intercetta una scorciatoia di sistema come `Super + Alt + V` durante la registrazione, attiva prima i pulsanti **Ctrl / Shift / Alt / Super** nella finestra di registrazione, poi premi solo il tasto principale (`V`).
5. **Tasti speciali e multimediali**: usa il menu a tendina **Quick special key** per inserire in modo pulito `Pause`, `PrintScreen`, `Play/Pause`, `Mute`, `Volume Up/Down`, `Prev/Next` o i tasti freccia senza interferenze di layout/IME.
6. Fai clic su **Save & Apply** per scrivere la tabella in `/sys/devices/platform/hp-wmi/macro_table` e salvarla in modo persistente in `/etc/omen-space/macros.json`.

### 3. Persistenza, sospensione/ripresa e backup

- **Riavvio e sospensione/ripresa**: `omen-space-daemon` ripristina automaticamente `/etc/omen-space/macros.json` all'avvio, e `hp-wmi` riproduce la tabella macro in cache dopo sospensione/ripresa.
- **Backup e ripristino**: le associazioni macro sono incluse in **Settings → Backup & Restore** (`Export` / `Import`). Sulle macchine non supportate, le sezioni macro importate vengono saltate in sicurezza.
- **Ripristino**: usa **Clear** su un singolo tasto o **Reset All** per ripristinare i valori predefiniti del firmware (`F13`–`F18`).

---

## Test su un modello candidato prioritario (3 passaggi)

Se il tuo portatile è nell'elenco dei **Candidati prioritari** sopra e mostra la schermata di rilevamento hardware in **Macro Keys**:

1. **Abilita temporaneamente la sonda opt-in** (non persiste tra i riavvii a meno che tu non aggiunga una configurazione modprobe):
   ```bash
   sudo modprobe -r hp_omen_extra hp_wmi && sudo modprobe hp_wmi force_macro_keys=1 && sudo modprobe hp_omen_extra
   ```
2. **Ricontrolla e testa**:
   - Fai clic su **Re-check** nella pagina **Macro Keys** (oppure premi `P1`–`P6` osservando **Live Key Detection**).
   - Se appare `/sys/devices/platform/hp-wmi/macro_table`, l'editor verrà caricato automaticamente. Prova a registrare una semplice scorciatoia su `P1` e a premere `P1`.
3. **Invia il tuo report hardware** così il tuo ID scheda può essere aggiunto all'allowlist delle schede verificate:
   - Fai clic su **Submit Macro Report** nella pagina **Macro Keys** (oppure **Settings → Debug Center → Macro Keys Hardware Diagnostics**).
   - Indica se `P1`–`P6` funzionano in Direct e nei livelli `Ctrl`/`Shift`/`Alt`, e allega qualsiasi output rilevante di `dmesg | grep -i hp_wmi` se qualcosa si comporta diversamente.

---

## Verifica hardware di riferimento (`88F7`)

Verificato end-to-end su **OMEN by HP Laptop 17-ck0xxx** (scheda `88F7`, BIOS `F.50`, Arch Linux, Wayland/Niri):

- **Driver del kernel (`hp-wmi`)**: zero errori `AE_AML_BUFFER_LIMIT` all'avvio/ricaricamento; `/sys/devices/platform/hp-wmi/macro_table` (4096 byte) esposto con il gating per scheda o `hp_wmi.force_macro_keys=1`; tabella completa riprodotta dopo la ripresa da `systemctl suspend`.
- **Mapping predefinito e D-Bus**: `evtest` ha verificato eventi `KEY_F13`–`KEY_F18` accoppiati senza tasti bloccati; `dbus-monitor` ha verificato i segnali `org.hp.omen.Platform.MacroKeyPressed("p1".."p6")` prima e dopo sospensione/ripresa.
- **Macro hardware personalizzate**: verificata la codifica della tabella `OFDA` con prefisso di lunghezza su tutti e 5 i livelli di trigger attivi contemporaneamente (`Direct`, `Ctrl + P`, `Shift + P`, `Alt + P`, `Extra`), la registrazione di scorciatoie globali Wayland (`Alt + Super + V`, `Super + F3`, `Alt + Super + A`), il ripristino automatico da `/etc/omen-space/macros.json` e l'esportazione/importazione da `Settings → Backup & Restore`.

---

## FAQ

- **Posso controllare l'RGB per tasto su P1–P6?**
  - Sulle tastiere RGB a 4 zone (come `88F7`, `gm2b=0x02`), P1–P6 condividono fisicamente la zona di retroilluminazione sinistra e non possono essere indirizzati singolarmente.
  - Sui modelli RGB per tasto (come Primax `0461:4E9A`), gli slot LED individuali esistono nell'hardware e vengono gestiti separatamente da questa funzione macro WMI.
- **Come posso riprodurre il tutorial integrato nell'app?**
  - Fai clic sul pulsante **Guide** in alto a destra nella pagina **Macro Keys** in qualsiasi momento.
