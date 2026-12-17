# Area di notifica di OMEN Space (`omen-tray`)

Il crate `omen-tray` fornisce un'icona leggera e discreta nella barra di sistema (AppIndicator/KDE System Notification Item) per OMEN Space. È pensato per essere eseguito in modo continuo in background senza consumare memoria o cicli CPU.

## Responsabilità e funzionalità

1. **Presenza in background:**
   - Funziona indipendentemente dall'applicazione GUI principale.
   - Utilizza il crate `ksni` per registrarsi senza soluzione di continuità nella barra di sistema dei moderni ambienti desktop come GNOME (tramite estensione AppIndicator), KDE Plasma, XFCE e Sway.
2. **Menu contestuale con azioni rapide:**
   - **Avvia GUI:** scorciatoia veloce per aprire l'applicazione completa `omen-gui`.
   - **Modalità di prestazione:** clic destro per passare rapidamente tra le modalità `Performance`, `Balanced` e `Eco`.
   - **Modalità ventole:** cambio rapido tra le modalità `Auto` e `Max`.
   - **Esci:** chiude correttamente l'applet dell'area di notifica.
3. **Integrazione D-Bus:**
   - Esattamente come `omen-gui` e `omen-cli`, l'applet dell'area di notifica è del tutto non privilegiato.
   - Invia in modo asincrono messaggi `zbus` al daemon root `omen-space-daemon` tramite D-Bus (interfacce `org.hp.omen.*`).

## Architettura tecnica

### Librerie principali
- **`ksni`**: libreria Rust che implementa il protocollo StatusNotifierItem (SNI). È lo standard moderno per le barre di sistema Linux, che sostituisce le icone incorporate legacy di X11.
- **`zbus`**: utilizzata per comunicare con il daemon D-Bus.
- **`tokio`**: runtime asincrono. Sebbene l'applet sia semplice, usa `tokio` per inviare messaggi D-Bus in modo asincrono senza bloccare il loop di eventi della GUI/della barra di sistema.

### Struttura del codice (`src/main.rs`)

1. **`struct Tray`**:
   La struttura principale che implementa il trait `ksni::Tray`. Definisce l'icona (`omen-space`) e il titolo.
2. **`fn menu(&self)`**:
   Questo metodo del trait costruisce la gerarchia effettiva del menu a tendina:
   - Usa `StandardItem` per i pulsanti cliccabili e `SubMenu` per le categorie annidate (es. "Güç Profili").
   - Quando si clicca una voce, viene eseguita la sua closure `activate`. Per le chiamate D-Bus, avvia un task `tokio::spawn` distaccato in modo che il menu dell'area di notifica si chiuda istantaneamente mentre il comando viene eseguito in background.
3. **`get_conn()`**:
   Funzione di supporto che tenta di connettersi al bus D-Bus. Usa per impostazione predefinita il bus di sistema, ma ricade sul bus di sessione se necessario per i test.
4. **`set_power_profile()` e `set_fan_mode()`**:
   Metodi di supporto che eseguono `conn.call_method()` rispettivamente verso gli endpoint `/org/hp/omen/Power` e `/org/hp/omen/Fan`.
5. **Loop di eventi principale (`main()`)**:
   Inizializza il logger, crea `ksni::TrayService`, lo avvia e poi entra in un loop infinito `tokio::time::sleep` per mantenere il processo attivo mentre il server SNI gira in un thread in background.

## Hotkey dell'overlay HUD rapido (Shift+F2 per impostazione predefinita)

L'area di notifica gestisce il ciclo di vita dell'HUD rapido (`omen-overlay`). Il percorso dalla pressione del tasto alla finestra è:

1. `omen-space-daemon` (root) legge la tastiera tramite evdev. Carica l'associazione dell'overlay dal file `~/.config/omenspace/settings.json` dell'utente attivo (`overlay_hotkey_code` + `overlay_hotkey_mods`, con l'etichetta in `overlay_hotkey`) e rilegge il file circa una volta al secondo, così una modifica si applica senza riavviare il daemon. L'impostazione predefinita è `Shift+F2` (`KEY_F2`, codice 60). L'associazione deve corrispondere esattamente ai modificatori: `Ctrl+Shift+F2` non attiva un'associazione `Shift+F2`.
2. Il daemon trasmette il segnale D-Bus `org.hp.omen.Platform.MacroKeyPressed("overlay")`. Anche `omen-cli overlay toggle` emette lo stesso segnale, il che lo rende un modo pratico per testare tutto dopo la tastiera.
3. `omen-tray` è iscritto a quel segnale (e si iscrive di nuovo se la connessione cade). Chiama `spawn_overlay()`.
4. `spawn_overlay()` è un **interruttore**: cerca un processo `omen-overlay` *attivo* dell'utente corrente (`overlay_proc::find_live_pids`, che legge `/proc` e ignora gli zombie). Se ne esiste uno gli invia `SIGTERM`; altrimenti ne avvia uno nuovo che viene raccolto da un thread in background.

### Modifica della hotkey

Apri la GUI principale → **Settings → Global Hotkey → Set New Hotkey**, poi premi la combinazione desiderata. `Esc` annulla la registrazione e il pulsante di ripristino riporta a `Shift+F2`. Il registratore memorizza il codice tasto evdev *fisico*, quindi l'associazione continua a funzionare su layout non QWERTY.

Gli stessi valori possono essere modificati manualmente in `~/.config/omenspace/settings.json`:

```json
"overlay_hotkey": "Ctrl+Shift+F5",
"overlay_hotkey_label": "F5",
"overlay_hotkey_code": 63,
"overlay_hotkey_mods": 5
```

`overlay_hotkey_mods` è una maschera di bit (`1` Ctrl, `2` Alt, `4` Shift, `8` Super). Se i campi codice/modificatori sono assenti, il daemon ripiega sul parsing della stringa `overlay_hotkey` (es. `"Shift+F2"`).

Note per il debug:

- Tutto quanto sopra viene registrato solo a livello `info`. Sia l'area di notifica sia il monitor hotkey del daemon lo abilitano per impostazione predefinita, quindi `journalctl --user -u 'app-omenspace\x2dtray@autostart.service'` mostra `Overlay hotkey detected, toggling overlay...` e `journalctl -u omen-space-daemon` mostra `HotkeyMonitor: overlay hotkey is now ...` più `HotkeyMonitor: Detected Hotkey / Macro Key: overlay`.
- L'HUD viene avviato su richiesta. Nulla lo mantiene in esecuzione in background e non ha una modalità `--daemon`.
- L'area di notifica deve essere in esecuzione perché la hotkey (e `omen-cli overlay toggle`) produca un effetto; la CLI segnala `OK` anche quando nessuna area di notifica è in ascolto.
- Se il BIOS ha abilitato la *Action Keys Mode*, la riga F invia tasti luminosità/media e devi tenere premuto `Fn` (`Fn+Shift+F2`) per generare un vero `F2`.
