---
title: Bandeja del sistema
---

# Bandeja de OMENSpace (`omen-tray`)

El crate `omen-tray` proporciona un icono de bandeja del sistema ligero y discreto (AppIndicator/KDE System Notification Item) para OMENSpace. Está pensado para ejecutarse continuamente en segundo plano sin consumir memoria ni ciclos de CPU.

## Responsabilidades y funciones

1. **Presencia en segundo plano:**
   - Se ejecuta de forma independiente de la aplicación GUI principal.
   - Utiliza el crate `ksni` para registrarse sin problemas en la bandeja del sistema de entornos de escritorio modernos como GNOME (mediante la extensión AppIndicator), KDE Plasma, XFCE y Sway.
2. **Menú contextual de acciones rápidas:**
   - **Launch GUI:** Atajo rápido para lanzar la aplicación completa `omen-gui`.
   - **Modos de rendimiento:** Clic derecho para alternar rápidamente entre los modos `Performance`, `Balanced` y `Eco`.
   - **Modos de ventilador:** Cambio rápido entre los modos de ventilador `Auto` y `Max`.
   - **Salir:** Termina correctamente el applet de bandeja.
3. **Integración con D-Bus:**
   - Al igual que `omen-gui` y `omen-cli`, el applet de bandeja no tiene privilegios.
   - Envía mensajes `zbus` de forma asíncrona al `omen-space-daemon` raíz a través de D-Bus (interfaces `org.hp.omen.*`).

## Arquitectura técnica

### Bibliotecas principales
- **`ksni`**: Biblioteca Rust que implementa el protocolo StatusNotifierItem (SNI). Es el estándar moderno para las bandejas del sistema Linux, en sustitución de los iconos embebidos heredados de X11.
- **`zbus`**: Se utiliza para comunicarse con el daemon de DBus.
- **`tokio`**: El runtime asíncrono. Aunque la bandeja es una aplicación sencilla, usa `tokio` para enviar mensajes DBus de forma asíncrona sin bloquear el bucle de eventos de la GUI/bandeja.

### Desglose del código (`src/main.rs`)

1. **`struct Tray`**:
   La estructura central que implementa el trait `ksni::Tray`. Define el icono (`omen-space`) y el título.
2. **`fn menu(&self)`**:
   Este método del trait construye la jerarquía real del menú desplegable:
   - Utiliza `StandardItem` para botones clicables y `SubMenu` para categorías anidadas (p. ej., "Perfil de energía").
   - Al hacer clic en un elemento se dispara su cierre `activate`. Para las llamadas DBus, genera una tarea `tokio::spawn` independiente para que el menú de la bandeja se cierre al instante mientras el comando se ejecuta en segundo plano.
3. **`get_conn()`**:
   Función auxiliar que intenta conectarse a DBus. Por defecto usa el bus del sistema, pero recurre al bus de sesión si es necesario para pruebas.
4. **`set_power_profile()` & `set_fan_mode()`**:
   Métodos auxiliares que ejecutan `conn.call_method()` apuntando a los endpoints `/org/hp/omen/Power` y `/org/hp/omen/Fan`, respectivamente.
5. **Bucle principal de eventos (`main()`)**:
   Inicializa el registrador, crea el `ksni::TrayService`, lo lanza y luego entra en un bucle infinito de `tokio::time::sleep` para mantener vivo el proceso mientras el servidor SNI se ejecuta en un hilo en segundo plano.

## Atajo del HUD rápido (Shift+F2 por defecto)

La bandeja gestiona el ciclo de vida del HUD rápido (`omen-overlay`). La ruta desde la pulsación de tecla hasta la ventana es:

1. `omen-space-daemon` (root) lee el teclado mediante evdev. Carga la combinación del HUD desde `~/.config/omenspace/settings.json` del usuario activo (`overlay_hotkey_code` + `overlay_hotkey_mods`, con la etiqueta en `overlay_hotkey`) y vuelve a leer el archivo aproximadamente una vez por segundo, por lo que un cambio se aplica sin reiniciar el daemon. El valor predeterminado es `Shift+F2` (`KEY_F2`, código 60). La combinación debe coincidir exactamente con los modificadores: `Ctrl+Shift+F2` no dispara una combinación `Shift+F2`.
2. El daemon emite la señal D-Bus `org.hp.omen.Platform.MacroKeyPressed("overlay")`. `omen-cli overlay toggle` emite exactamente la misma señal, lo que lo convierte en una forma práctica de probar todo después del teclado.
3. `omen-tray` está suscrito a esa señal (y se vuelve a suscribir si la conexión se pierde). Llama a `spawn_overlay()`.
4. `spawn_overlay()` es un **alternador**: busca un proceso `omen-overlay` *vivo* del usuario actual (`overlay_proc::find_live_pids`, que lee `/proc` e ignora los zombis). Si existe, se le envía `SIGTERM`; en caso contrario, se inicia uno nuevo y un hilo en segundo plano lo recolecta.

### Cambiar el atajo

Abre la GUI principal → **Settings → Global Hotkey → Set New Hotkey** y pulsa la combinación deseada. `Esc` cancela el grabador y el botón de restablecer recupera `Shift+F2`. El grabador guarda el código de tecla evdev *físico*, por lo que la combinación sigue funcionando en diseños que no son QWERTY.

Los mismos valores también pueden editarse a mano en `~/.config/omenspace/settings.json`:

```json
"overlay_hotkey": "Ctrl+Shift+F5",
"overlay_hotkey_label": "F5",
"overlay_hotkey_code": 63,
"overlay_hotkey_mods": 5
```

`overlay_hotkey_mods` es una máscara de bits (`1` Ctrl, `2` Alt, `4` Shift, `8` Super). Si faltan los campos de código/modificador, el daemon recurre a analizar la cadena `overlay_hotkey` (p. ej., `"Shift+F2"`).

Notas de depuración:

- Todo lo anterior solo se registra en nivel `info`. Tanto la bandeja como el monitor de atajos del daemon lo habilitan de forma predeterminada, por lo que `journalctl --user -u 'app-omenspace\x2dtray@autostart.service'` muestra `Overlay hotkey detected, toggling overlay...` y `journalctl -u omen-space-daemon` muestra `HotkeyMonitor: overlay hotkey is now ...` además de `HotkeyMonitor: Detected Hotkey / Macro Key: overlay`.
- El HUD se inicia a demanda. Nada lo mantiene en ejecución en segundo plano y no tiene modo `--daemon`.
- La bandeja debe estar en ejecución para que el atajo (y `omen-cli overlay toggle`) hagan algo; la CLI informa `OK` aunque no haya ninguna bandeja escuchando.
- Si tu BIOS tiene *Action Keys Mode* activado, la fila F envía teclas de brillo/multimedia y necesitas mantener `Fn` (`Fn+Shift+F2`) para generar una `F2` real.
