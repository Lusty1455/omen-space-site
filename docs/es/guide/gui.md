---
title: Interfaz gráfica
---

# GUI de OMEN Space (`omen-gui`)

Construida con **Rust**, **GTK4** y **Libadwaita**, `omen-gui` ofrece un centro de control de escritorio adaptable sin privilegios de root.

## Diseño de navegación (`main.rs`)

- **Pestañas principales de hardware (barra lateral):**
  1. **Rendimiento** (`performance_control.rs` + `monitoring::build_telemetry_dock()`): perfiles Eco / Equilibrado / Rendimiento con iconos SVG a medida y píldoras compactas de sincronización de energía en el encabezado (**System PM** / **Battery Eco** con detección de `TLP`/`auto-cpufreq`), ventilador Automático / Máx / Personalizado / Preajustes / **+ Nuevo preajuste** / Delegar a EC, editor de curvas de CPU y GPU a todo el ancho adaptable al tema, y un muelle de telemetría sin bordes **CPU | GPU | Estado del dispositivo** fijado al pie de la ventana.
  2. **Energía y batería** (`undervolt.rs`, `undervolt_trial.rs`): **Limitador de carga de batería** arriba (umbrales de parada/inicio con histéresis, protección de retención al apagado, omisión única al 100 %), seguido de offsets de voltaje de CPU (con confirmación de prueba de 60 s para offsets grandes), RAPL `PL1`/`PL2` y techo TCC.
  3. **Conmutador de gráficos** (`mux.rs`): tarjetas de modo condicionadas por hardware (Advanced Optimus e Integrado solo aparecen si BIOS los admite), enrutamiento de pantallas conectadas, estado pasivo D3cold y copia de lanzamiento de PRIME Offload con un clic.
  4. **Monitor del sistema** (`monitoring/`): conmutador de encabezado segmentado **Hardware | Network** y franja de resumen en vivo (**System Power**, **Power Profile**, **Fan Mode** y rendimiento **Network** en vivo). **Hardware** muestra paneles unificados de telemetría de CPU y GPU con gráficos de área Cairo de 60 segundos conmutables de **Power / Temp / Load**, **Memory & Storage**, **Battery & Power** y metadatos de firmware; **Network** aloja 3 paneles independientes (telemetría de velocidad/latencia de red de 3 minutos con ping `WatchNetwork` solo a destinos mapeados, controles de Network Booster con divulgación progresiva y copia de `omen-cli game-run`, y tráfico/límites por aplicación).
  5. **RGB Studio** (`keyboardrgb/` + `desktop_rgb_gui.rs`): teclado interactivo hidratado por el daemon con detección automática de distribución del SO (`EN / DE / TR-Q / IT / ES`), barra de luz y pintor de zonas de escritorio + preajustes de animación.
  6. **Gestor de perfiles** (`appprofiles.rs`): reglas automáticas de rendimiento y ventilador por aplicación (Wayland y X11).
  7. **Seguridad** (`security.rs`): comprobaciones de postura de seguridad del sistema en solo lectura (Secure Boot, firma de módulos MOK, TPM, bloqueo del kernel, mitigaciones de CPU, BIOS/fwupd, LUKS, cortafuegos), estado de autorización Polkit y protección de undervolt, estado de la fuente de actualización propiedad de root, controles de privacidad de cámara web/micrófono, alertas opcionales de BadUSB USB y nuevos oyentes TCP, e historial de cambios con búsqueda.
- **Elemento inferior fijado — Centro de ajustes unificado (`settings.rs`):**
  - Pestañas en píldora segmentadas (**General | Updates | Diagnostics**) que alojan preferencias de la aplicación (`General`), actualizaciones OTA + firmware `fwupd` (`updater/`) y volcados de diagnóstico de GitHub con un clic (`debug_center.rs`).

## Escalado y localización de la interfaz

- **Escala de interfaz (`ui_scale.rs`):** `Ctrl+Shift+Plus` / `Minus` / `0` reescala limpiamente longitudes CSS `px` y `gtk-xft-dpi` entre `80%` y `200%`.
- **Localización (`i18n/`):** **English**, **Türkçe**, **Español**, **简体中文** e **Italiano** intercambiables en tiempo de ejecución.
