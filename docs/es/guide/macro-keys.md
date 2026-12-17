---
title: Teclas macro
---

# Teclas macro de hardware P1–P6 (experimental)

<p align="center">
  <img src="/images/macro-keys.png" width="90%" alt="OMEN Space — P1–P6 Hardware Macro Keys Editor" />
</p>

OMEN Space admite la inicialización, grabación en vivo y programación de 5 capas de teclas macro **P1–P6** respaldadas por hardware en portátiles HP OMEN cuyo Controlador Integrado (EC) expone la tabla de macros WMI `0x20008` (`CommandType 0x0F` / `0x17`).

> **Estado experimental**: Las placas no verificadas se dejan intactas intencionalmente de forma predeterminada para que los portátiles sin hardware P1–P6 o con diseños de firmware distintos permanezcan totalmente seguros. Las placas verificadas funcionan automáticamente; las placas candidatas pueden habilitarse de forma segura con un único parámetro de módulo.

---

## Modelos compatibles y candidatos prioritarios

### 1. Verificados (habilitados automáticamente)

| Serie | Modelos representativos | ID de placa verificados | Notas |
| --- | --- | --- | --- |
| **OMEN 17-ck0xxx** (2021, 11.ª gen Intel / Cybug) | `17-ck0xxx`, `17t-ck000` | `88F7` | Tabla de macros de hardware completa de 5 capas (`OFDA`), restauración tras suspensión/reanudación y mapeo predeterminado `F13`–`F18` verificados. |
| **OMEN 17-cm2xxx** (2023, 13.ª gen Intel) | `17-cm2xxx` | `8BB0` | Verificado en Issue #537 (BIOS `F.16`); teclas físicas P1–P6 y la misma tabla de macros `OFDA` verificadas. |

### 2. Candidatos prioritarios (alta probabilidad — probar con indicador de adhesión)

Estos modelos incluyen teclas físicas P1–P6 en la columna izquierda, gestionadas por OMEN Command Center / OMEN Gaming Hub en Windows, y comparten la misma arquitectura WMI (`0x20008`) + EC + `atkbd`. Son la máxima prioridad para la verificación comunitaria:

| Prioridad | Serie | Modelos representativos | Ejemplos de ID de placa | Notas |
| --- | --- | --- | --- | --- |
| **Nivel 1 (máxima)** | **OMEN 17-ck0xxx** (otras variantes) | `17-ck0010nr`, `17t-ck000` | Otras placas `17-ck0` | Mismo chasis y generación de firmware que `88F7`. |
| **Nivel 1 (máxima)** | **OMEN 17-ck1xxx** (2022, 12.ª gen Intel) | `17-ck1021nr`, `17t-ck100` | `8A17`, `8A18` | Mismo chasis `17-ck`. El RGB por tecla (`0461:4E9A`) usa USB HID para la iluminación, mientras que las macros P1–P6 siguen usando EC/WMI. |
| **Nivel 1 (máxima)** | **OMEN 17-cm2xxx** (otras variantes) | `17-cm2010nr`, `17t-cm200` | Otras placas `17-cm2` | Mismo chasis y generación de firmware que `8BB0` (verificado en Issue #537). |
| **Nivel 2 (alta)** | **OMEN 17-ck2xxx** (2023, 13.ª gen Intel) | `17-ck2039TX`, `17t-ck200` | Placas `17-ck2` | Se conservan las teclas físicas P1–P6; verifica si la BIOS sigue aceptando `0x20008 / 0x0F / 0x17`. |
| **Nivel 2 (alta)** | **OMEN 17-cb0xxx / 1xxx** (2019–2020) | `17-cb0020nr`, `17-cb1070nr`, `17t-cb100` | `8603` | Usa OMEN Command Center / Gaming Hub; hay que confirmar los códigos de escaneo predeterminados y el orden de capas `OFDA`. |
| **Nivel 2 (alta)** | **OMEN X 2S 15-dg0xxx** (2019, doble pantalla) | `15-dg0010nr`, `15-dg0005TX` | Placas `15-dg0` | Gestionado por OMEN Command Center / Gaming Hub; requiere verificación con adhesión. |
| **Nivel 2 (alta)** | **OMEN 17-an0xxx / 1xxx** (2017–2018) | `17-an012dx`, `17-an120nr`, `17t-an000` | Placas `17-an` | Generación anterior de Command Center; comprueba si coinciden los códigos de escaneo predeterminados y los límites de ranuras. |
| **Nivel 2 (alta)** | **OMEN X 17-ap0xxx** (2017) | `17-ap010nr`, `17-ap020nr`, `17t-ap000` | Placas `17-ap` | Primer chasis insignia con columna P1–P6 izquierda; requiere verificación con adhesión. |

### 3. Protocolo distinto / se necesita adaptación comunitaria

Estos modelos usan un protocolo subyacente diferente o no incluyen una columna física P1–P6, por lo que no pueden reutilizar directamente la tabla de macros WMI `0x20008` actual tal cual:

- **OMEN 15-5000 / 5100 / 5200 originales (2014–2015)**: Usan el *HP OMEN Control* independiente heredado en lugar de la tabla de macros WMI `0x20008` moderna.
- **Teclados USB externos de OMEN** (p. ej., ediciones SteelSeries, OMEN Sequencer / Spacer): Los gestiona el firmware USB HID externo, no la ruta EC/WMI del portátil.
- **Modelos sin columna física P1–P6**: `OMEN 17-db`, `OMEN 15/16` modernos y portátiles `Victus`.

> **¿Tienes teclas físicas P1–P6 en uno de estos u otro modelo no listado?** Eres muy bienvenido a experimentar adaptándolo tú mismo (los PR son bienvenidos), o abrir un informe mediante **Submit Macro Report** con registros adicionales (`dmesg | grep -i hp_wmi`, salida de `evtest` / `lsusb` o detalles de ACPI) para que podamos intentar investigar la compatibilidad juntos.

---

## Uso de las teclas macro (dispositivos compatibles)

### 1. Cinco capas de disparo activas simultáneamente

A diferencia de los perfiles de software que requieren cambio manual, las **5 capas (30 ranuras en total)** se escriben en el EC del portátil y permanecen activas al mismo tiempo:

| Pestaña en la GUI | Disparador físico | Salida predeterminada |
| --- | --- | --- |
| **Directo** | Pulsar `P1`–`P6` directamente | `F13`–`F18` |
| **Ctrl + P** | Mantener `Ctrl` + pulsar `P1`–`P6` | Valor predeterminado del firmware |
| **Mayús + P** | Mantener `Shift` + pulsar `P1`–`P6` | Valor predeterminado del firmware |
| **Alt + P** | Mantener `Alt` + pulsar `P1`–`P6` | Valor predeterminado del firmware |
| **Extra** | Capa extra de hardware (si el EC la emite) | Valor predeterminado del firmware |

> Cuando se asigna una macro personalizada a `Ctrl/Shift/Alt + P`, el EC libera automáticamente el modificador mantenido antes de reproducir la pulsación grabada.

### 2. Grabación de atajos y secuencias

1. Abre **Macro Keys** en OMEN Space.
2. Selecciona la pestaña de la capa de disparo (`Direct`, `Ctrl + P`, `Shift + P`, `Alt + P` o `Extra`) y haz clic en **Record** en cualquier fila `P1`–`P6`.
3. Elige un modo:
   - **Atajo (acorde)**: Captura modificadores + una tecla (por ejemplo, `Alt + Super + V` o `Super + F3`).
   - **Secuencia**: Graba cada pulsación y liberación de tecla en orden.
4. **Consejo para atajos globales en Wayland**: Si tu compositor (Niri, GNOME, KDE, Hyprland) intercepta un atajo del sistema como `Super + Alt + V` durante la grabación, activa primero los botones **Ctrl / Shift / Alt / Super** dentro del diálogo del grabador y luego pulsa solo la tecla principal (`V`).
5. **Teclas especiales y multimedia**: Usa el menú desplegable **Quick special key** para insertar `Pause`, `PrintScreen`, `Play/Pause`, `Mute`, `Volume Up/Down`, `Prev/Next` o teclas de flecha limpiamente, sin interferencias de distribución/IME.
6. Haz clic en **Save & Apply** para escribir la tabla en `/sys/devices/platform/hp-wmi/macro_table` y persistirla en `/etc/omen-space/macros.json`.

### 3. Persistencia, suspensión/reanudación y copia de seguridad

- **Reinicio y suspensión/reanudación**: `omen-space-daemon` restaura automáticamente `/etc/omen-space/macros.json` al arrancar y `hp-wmi` reproduce la tabla de macros en caché tras la suspensión/reanudación.
- **Copia de seguridad y restauración**: Las asignaciones de macros se incluyen en **Settings → Backup & Restore** (`Export` / `Import`). En equipos no compatibles, las secciones de macros importadas se omiten de forma segura.
- **Restablecer**: Usa **Clear** en una sola tecla o **Reset All** para restaurar los valores predeterminados del firmware (`F13`–`F18`).

---

## Prueba en un modelo candidato prioritario (3 pasos)

Si tu portátil está en la lista **Priority Candidates** anterior y muestra la pantalla de detección de hardware en **Macro Keys**:

1. **Habilita temporalmente la sonda de adhesión** (no persiste tras reiniciar salvo que añadas una configuración de modprobe):
   ```bash
   sudo modprobe -r hp_omen_extra hp_wmi && sudo modprobe hp_wmi force_macro_keys=1 && sudo modprobe hp_omen_extra
   ```
2. **Vuelve a comprobar y prueba**:
   - Haz clic en **Re-check** en la página **Macro Keys** (o pulsa `P1`–`P6` mientras observas **Live Key Detection**).
   - Si aparece `/sys/devices/platform/hp-wmi/macro_table`, el editor se cargará automáticamente. Intenta grabar un atajo sencillo en `P1` y pulsa la tecla.
3. **Envía tu informe de hardware** para que tu ID de placa pueda añadirse a la lista permitida verificada:
   - Haz clic en **Submit Macro Report** en la página **Macro Keys** (o **Settings → Debug Center → Macro Keys Hardware Diagnostics**).
   - Indica si `P1`–`P6` funcionan en Direct y en las capas `Ctrl`/`Shift`/`Alt`, y adjunta cualquier salida relevante de `dmesg | grep -i hp_wmi` si algo se comporta de forma diferente.

---

## Verificación de hardware de referencia (`88F7`)

Verificado de extremo a extremo en **OMEN by HP Laptop 17-ck0xxx** (placa `88F7`, BIOS `F.50`, Arch Linux, Wayland/Niri):

- **Controlador del kernel (`hp-wmi`)**: Cero errores `AE_AML_BUFFER_LIMIT` al arrancar/recargar; `/sys/devices/platform/hp-wmi/macro_table` (4096 bytes) expuesto con el filtro de placa o `hp_wmi.force_macro_keys=1`; tabla completa reproducida tras reanudar de `systemctl suspend`.
- **Mapeo predeterminado y D-Bus**: `evtest` verificó eventos `KEY_F13`–`KEY_F18` emparejados sin teclas atascadas; `dbus-monitor` verificó señales `org.hp.omen.Platform.MacroKeyPressed("p1".."p6")` antes y después de suspensión/reanudación.
- **Macros de hardware personalizadas**: Codificación de tabla `OFDA` empaquetada con prefijo de longitud verificada en las 5 capas de disparo activas simultáneamente (`Direct`, `Ctrl + P`, `Shift + P`, `Alt + P`, `Extra`), grabación de atajos globales en Wayland (`Alt + Super + V`, `Super + F3`, `Alt + Super + A`), restauración automática de `/etc/omen-space/macros.json` y exportación/importación de `Settings → Backup & Restore`.

---

## Preguntas frecuentes

- **¿Puedo controlar el RGB por tecla en P1–P6?**
  - En teclados RGB de 4 zonas (como `88F7`, `gm2b=0x02`), P1–P6 comparten físicamente la zona de retroiluminación izquierda y no se pueden direccionar individualmente.
  - En modelos RGB por tecla (como Primax `0461:4E9A`), existen ranuras LED individuales en el hardware y se gestionan por separado de esta función de macros WMI.
- **¿Cómo reproduzco el tutorial integrado?**
  - Haz clic en el botón **Guide** en la esquina superior derecha de la página **Macro Keys** en cualquier momento.
