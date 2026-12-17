# Sitio web oficial y documentación en línea de OMEN Space

<p>🌐 <a href="../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.tr.md">Türkçe</a> · <strong>Español</strong> · <a href="README.it.md">Italiano</a></p>

Este repositorio es el **sitio web oficial / sitio de documentación independiente** de [OMEN Space](https://github.com/omenspace/omen-space), publicado en <https://omenspace.github.gv.uy>.

- Ofrece a los usuarios una página principal del producto (funciones, consulta de compatibilidad de placas, vistas previas de la interfaz, comandos de instalación en una línea) y documentación multilingüe (instalación, arquitectura, backend, controlador, GUI, CLI, bandeja del sistema, teclas macro, guía de contribución).
- **Se mantiene deliberadamente independiente del repositorio upstream `omen-space`**: los recursos estáticos del sitio, la configuración de SEO y los textos traducidos no entran en el repositorio principal upstream, de modo que los cambios del sitio no contaminan las ramas de PR ni el historial de commits upstream. Cualquier cambio de código upstream debe enviarse al repositorio `omen-space`.

---

## 1. Pila tecnológica y arquitectura de despliegue

| Componente | Descripción |
| --- | --- |
| Marco de documentación | VitePress (`latest` en `package.json`, versión instalada actualmente 1.6.4); `cleanUrls: true` genera páginas estáticas sin la extensión `.html` |
| Componentes de frontend | Componentes de archivo único Vue 3 (3.5.x), registrados globalmente mediante `docs/.vitepress/theme/index.ts` |
| Plataforma de despliegue | Cloudflare Workers Static Assets (`wrangler` `latest`, actualmente 4.175.0) |
| Configuración de despliegue | `wrangler.jsonc` |
| Caché y cabeceras de respuesta | `docs/public/_headers` (se copia a `dist/_headers` tras la compilación) |
| Configuración de rastreadores | `docs/public/robots.txt` + `sitemap.xml` generado en la compilación |

### 1.1 Ajustes clave de `wrangler.jsonc`

- `name`: `omen-space-site`
- `assets.directory`: `./docs/.vitepress/dist` (directorio de salida predeterminado de VitePress)
- `assets.not_found_handling`: `404-page` — las rutas no coincidentes devuelven el `404.html` compilado en lugar de un fallback SPA, conservando la semántica real de 404
- `routes`: `{ pattern: "omenspace.github.gv.uy", custom_domain: true }` — enlaza el dominio personalizado directamente, sin necesidad de configurar manualmente `routes`/zone

### 1.2 Estrategia de caché de `docs/public/_headers`

```text
/assets/*   Cache-Control: public, max-age=31536000, immutable
/images/*   Cache-Control: public, max-age=31536000, immutable
```

Los artefactos de compilación con hash de contenido y las capturas de pantalla se almacenan en caché como inmutables durante un año; el HTML no usa caché fuerte, por lo que las páginas y las etiquetas SEO surten efecto inmediatamente después de cada despliegue.

---

## 2. Vistazo a la estructura de directorios

```text
.
├── package.json                  # scripts npm y devDependencies (vitepress / wrangler)
├── wrangler.jsonc                # configuración de despliegue de Workers Static Assets (directorio, 404, dominio personalizado)
├── README.md                     # README en inglés
├── readme/                       # README traducidos: README.zh-CN.md / README.tr.md / README.es.md / README.it.md
├── scripts/
│   └── verify-site.mjs           # 7 puertas de auditoría automatizadas (npm run verify)
└── docs/
    ├── index.md                  # página principal en inglés (con Gallery / BoardChecker / InstallTabs)
    ├── guide/                    # 10 documentos en inglés (index / install / architecture / backend /
    │                             #   driver / gui / cli / tray / macro-keys / CONTRIBUTING)
    ├── boards/
    │   ├── [id].md               # plantilla dinámica para las páginas de detalle de placa
    │   └── [id].paths.ts         # reutiliza boardPaths.ts para generar todas las rutas de placas
    ├── zh/ tr/ es/ it/           # 4 directorios de idioma, con estructura idéntica a la inglesa
    │   ├── index.md
    │   ├── guide/ (10 documentos)
    │   └── boards/[id].md + [id].paths.ts
    ├── public/
    │   ├── _headers              # cabeceras de caché inmutables para /assets/* y /images/*
    │   ├── robots.txt            # Allow: / + Sitemap apuntando al dominio en producción
    │   └── images/               # capturas (png original + webp comprimido) e icono del sitio omenspace-64.webp
    └── .vitepress/
        ├── config.mts            # configuración de sitio / idiomas / SEO / navegación-barra lateral / JSON-LD
        ├── data/
        │   ├── boards.json       # datos de compatibilidad de placas sincronizados desde upstream (models / verified_boards / wmaa_abort_prone_boards)
        │   └── boardPaths.ts     # lee boards.json y deduplica por product_id para generar las rutas de placas
        └── theme/
            ├── index.ts          # extiende el tema por defecto y registra 4 componentes globales
            ├── Layout.vue        # inyecta ThemeSwitcher en la navegación de escritorio y el cajón móvil, y añade el ancla #features
            ├── custom.css        # estilos de tema claro/oscuro basados en dos conjuntos de variables semánticas
            └── components/
                ├── Gallery.vue        # galería de capturas de la página principal (WebP + lightbox)
                ├── BoardChecker.vue   # consulta / filtrado de compatibilidad de placas (lee boards.json)
                ├── InstallTabs.vue    # selector de método de instalación (script de una línea / compilar desde código fuente, etc.)
                └── ThemeSwitcher.vue  # selector de tema de tres estados claro / oscuro / automático
```

> Nota: `docs/.vitepress/cache`, `docs/.vitepress/dist`, `node_modules` y `.wrangler` están incluidos en `.gitignore` y no se versionan.

---

## 3. Funciones principales y detalles de ingeniería

### 3.1 Localización de todo el sitio en 5 idiomas

- Idiomas y rutas: English `/`, 简体中文 `/zh/`, Türkçe `/tr/`, Español `/es/`, Italiano `/it/`; la tabla `LOCALES` de `docs/.vitepress/config.mts` define centralizadamente `hreflang` / `lang` / `prefix`.
- El conjunto de idiomas se mantiene alineado con `omen-types/src/i18n.rs` de upstream, evitando que el sitio y la aplicación de escritorio difieran en los idiomas admitidos.
- Escala: **596 páginas HTML estáticas** en la salida de compilación; **10 documentos por idioma** (`docs/guide/*.md` y 4 copias localizadas); `docs/.vitepress/data/boards.json` contiene **108 identificadores únicos de placa** (deduplicados por `product_id` en minúsculas), a partir de los cuales `getBoardPaths()` en `boardPaths.ts` genera automáticamente **5 × 108 páginas de detalle de placa**.
- Cero 404 al cambiar de idioma: el conjunto de rutas es completamente simétrico en todos los idiomas, y tanto los `hreflang` como los enlaces del menú de idiomas se construyen directamente a partir de `prefix`, de modo que no existe ninguna página presente solo en algunos idiomas.

### 3.2 Estructura de la página principal y los 4 componentes personalizados

`docs/index.md` sigue un orden de secciones orientado a la conversión: **Hero + franja de confianza 2×2 de igual altura → `#gallery` (galería de capturas) → `#boards` (consulta rápida de placas compatibles) → `#install` (instalación en una línea) → `#features` (6 tarjetas de funciones principales)** (el ancla `#features` la añade `Layout.vue` tras el montaje sobre `.VPHome .VPFeatures`).

- **`Gallery.vue`**: galería interactiva con 9 capturas de las interfaces principales (lee `/images/*.webp` y declara `width`/`height` explícitos para evitar CLS); admite cambio por pestañas, flechas izquierda/derecha, navegación con teclado `←`/`→` y ampliación en lightbox a pantalla completa al hacer clic (`Esc` o clic en la capa de superposición lo cierra); un escenario flex centrado evita que imágenes pequeñas como `overlay.webp` se estiren o deformen.
- **`BoardChecker.vue`**: hace directamente `import boardsData from '../../data/boards.json'` (108 modelos / 95 verificados por hardware); permite filtrar por ID de placa / nombre de modelo / familia, copiar con un clic el comando de consulta `cat /sys/devices/virtual/dmi/id/board_name`, muestra 12 tarjetas por defecto con opción de expandir todas de una vez (eliminando el desplazamiento anidado), resalta la insignia `product_id` y muestra un resumen `notes` truncado a dos líneas para distinguir modelos con el mismo nombre; al hacer clic se va directamente a la página de detalle de la placa, y el estado vacío rellena automáticamente el título del Issue de GitHub (ya se evita el error de concatenación del valor predeterminado `all`).
- **`InstallTabs.vue`**: cambio y copia con un clic entre `Stable` / `Canary` / `Arch Linux` / `NixOS`; los bloques de comandos usan `white-space: pre; overflow-x: auto` para evitar que los argumentos se partan en varias líneas; incluye un acceso a la revisión del código fuente `Inspect install.sh` y un enlace a la documentación de instalación localizada.
- **`ThemeSwitcher.vue`**: admite cambio de tres estados: **Auto (claro de 07:00 a 18:59 / oscuro de 19:00 a 06:59, resincronizado cada 60 segundos y al volver a la página)** y **claro / oscuro manual**, persistido en la clave `omen-theme-mode` de `localStorage`, con una insignia neutra de baja saturación; `Layout.vue` lo monta tanto en `#nav-bar-content-after` como en `#nav-screen-content-after`.
- **`custom.css`**: define dos conjuntos de variables semánticas para `:root` y `.dark` (`--omen-switcher-bg`, `--omen-input-bg`, `--omen-footer-bg`, `--omen-panel-bg`, `--omen-stage-bg`) y oculta el selector predeterminado de VitePress (`.VPNavBarAppearance` / `.VPNavScreenAppearance`) para evitar dos puntos de entrada de tema; además restringe las tablas de `/boards/[id]` y los textos largos a desplazamiento local, eliminando la barra de desplazamiento horizontal de toda la página.

### 3.3 Optimizaciones de SEO, visuales y de rendimiento

- **SEO**: `cleanUrls` genera URL limpias; `sitemap.xml` lo produce VitePress con `hostname: https://omenspace.github.gv.uy`; `robots.txt` apunta al sitemap; `transformHead()` genera dinámicamente para cada página un `canonical` absoluto `https` y **6 entradas `hreflang`** (`en` / `zh-CN` / `tr` / `es` / `it` / `x-default`); las páginas principales inyectan además JSON-LD de `SoftwareApplication` (con `inLanguage`).
- **Compartir en redes sociales**: en todo el sitio hay etiquetas `og:type` / `og:site_name` / `og:title` / `og:description` / `og:image` / `og:url` y `twitter:card=summary_large_image`; `transformPageData()` escribe para cada página de placa un título real con `model_name` y una descripción localizada basándose en `boards.json`.
- **Tema sin FOUC**: el script en línea del `head` de `config.mts` lee `omen-theme-mode` antes del primer pintado, evalúa el intervalo automático con `getHours()` (19:00–07:00 cuenta como noche), ejecuta `classList.toggle('dark', ...)` y sincroniza `vitepress-theme-appearance`.
- **Iconos**: los caracteres `⌕` (búsqueda) y `⧉` (copiar), que antes dependían de fuentes de reserva, se sustituyeron por SVG en línea, eliminando los recuadros de glifo ausente (esta restricción está incluida en la comprobación 7).
- **Peso de las imágenes**:
  - Las capturas de la galería se convirtieron todas a WebP: PNG sumaba unos 686 KB → WebP unos 307 KB (**-55,2 %**).
  - El logotipo de navegación pasó a `docs/public/images/omenspace-64.webp`: 121 KB → 922 B (**-99,2 %**).

---

## 4. Puertas de auditoría automatizadas (`npm run verify`)

`scripts/verify-site.mjs` lee directamente `docs/.vitepress/dist` y arranca `vitepress preview --port 4173` cuando es necesario para realizar validaciones HTTP reales; si cualquier elemento falla, devuelve `exit code 1`. Hay 7 comprobaciones en total:

| # | Comprobación | Qué se valida |
| --- | --- | --- |
| 1 | 5-Locale Route Parity | Tomando como referencia `index.html`, `guide/*.html` y `boards/*.html` del idioma raíz (inglés), comprueba una a una que existan rutas con el mismo nombre en `zh/`, `tr/`, `es/` e `it/` |
| 2 | Internal Links & Assets | Tras eliminar `<script>`/`<style>`/comentarios, valida que todos los `<a href>` internos apunten a HTML resoluble y todos los `<img src>` a archivos reales dentro de `dist` |
| 3 | Cross-Locale Leakage Audit | En el `<main>`/`<aside>`/`<header>` de las páginas no inglesas, excluyendo los nombres de clase del selector de idioma, comprueba que los enlaces a `/guide` y `/boards` lleven el prefijo del idioma actual y no apunten a otro idioma |
| 4 | SEO, Canonical, Hreflang, JSON-LD, Sitemap, Robots, Headers | Comprueba que existan `sitemap.xml`, `robots.txt`, `_headers` y `404.html`; que cada página tenga `<title>` y `meta description` no vacíos; que `canonical` sea https absoluto sin `.html` ni `//` redundantes; exactamente 6 `hreflang` (`en, zh-CN, tr, es, it, x-default`); que las 5 páginas principales tengan `application/ld+json` analizable; y que no quede interpolación `{{ }}` sin renderizar en el texto visible |
| 5 | Live HTTP Preview Check | Arranca la vista previa local y solicita 18 rutas (5 páginas principales, 5 páginas de documentación, 5 páginas `/boards/88f7`, `sitemap.xml`, `robots.txt` y una ruta que debe devolver 404), validando los códigos de estado y que `<html lang>` coincida con lo esperado (`en-US`/`zh-CN`/`tr-TR`/`es-ES`/`it-IT`) |
| 6 | Dual-Theme & Time-Adaptive Switcher Audit | Comprueba que los hex de fondo oscuro (`0f0f13`, etc.) de `custom.css` no se filtren fuera del ámbito `.dark`; que existan las 5 variables semánticas; que el selector de tema predeterminado de VitePress esté oculto; que todas las páginas HTML contengan los cuatro elementos del script de tema en línea (`omen-theme-mode`, `getHours()`, `classList.toggle('dark')`, `vitepress-theme-appearance`); y que las 5 páginas principales rendericen `omen-theme-switcher` y el `omen-theme-switcher__seg` móvil |
| 7 | UI/UX Hygiene | Ni el HTML del sitio ni el código de `docs/.vitepress/theme` pueden contener los caracteres de glifo ausente `U+2315` (`⌕`) y `U+29C9` (`⧉`); los títulos de los enlaces de comentarios de placas no pueden contener el valor de filtro genérico `all` (`request%3A%20all`) |

---

## 5. Manual de mantenimiento diario (SOP)

### 5.1 Comandos habituales

| Comando | Propósito |
| --- | --- |
| `npm install` | Instala las dependencias (`vitepress`, `wrangler`) |
| `npm run dev` | Inicia el servidor de desarrollo local (`vitepress dev docs`) |
| `npm run build` | Compila el sitio estático en `docs/.vitepress/dist` (`vitepress build docs`) |
| `npm run preview` | Previsualiza localmente el resultado compilado (`vitepress preview docs`) |
| `npm run verify` | Ejecuta las 7 comprobaciones de `scripts/verify-site.mjs` (**requiere `npm run build` antes**) |
| `npm run deploy` | Compila y despliega en Cloudflare (`vitepress build docs && wrangler deploy`) |

> Actualmente este repositorio **no** tiene scripts de sincronización/conversión independientes (en `scripts/` solo existe `verify-site.mjs`); la sincronización de datos upstream y la compresión de imágenes son operaciones manuales puntuales, descritas más abajo.

### 5.2 Sincronización de datos upstream y actualizaciones de versión

1. **Datos de compatibilidad de placas `docs/.vitepress/data/boards.json`**
   - Sincronice y sobrescriba este archivo desde la fuente de datos de placas del repositorio upstream `omen-space`, conservando la estructura de nivel superior `models` / `verified_boards` / `wmaa_abort_prone_boards`.
   - Cada registro de `models` necesita al menos `product_id`, `model_name`, `model_year` y `family` (`boardPaths.ts` y `BoardMeta` en `config.mts` dependen de estos campos).
   - Tras sobrescribirlo, el número de rutas sigue automáticamente la cantidad de `product_id` únicos; **no** hace falta añadir páginas manualmente. Después de compilar, use las comprobaciones 1 y 2 para confirmar que las páginas de placa existen en los 5 idiomas.
2. **Número de versión de Release**
   - El número de versión está codificado en las entradas `v2.8.2` del `themeConfig.nav` de cada idioma, ubicado en `docs/.vitepress/config.mts` (6 lugares en total: el `themeConfig.nav` raíz y el `themeConfig.nav` de `locales.root/zh/tr/es/it`).
   - Todos los enlaces apuntan a `RELEASE = https://github.com/omenspace/omen-space/releases/latest`, así que normalmente solo hay que cambiar el número de versión del texto.
3. **Contenido de la documentación**
   - Fuente en inglés: `docs/guide/*.md`; traducciones: `docs/{zh,tr,es,it}/guide/*.md` (10 archivos cada una, con nombres de archivo idénticos a los ingleses).
4. **Capturas y recursos de imagen**
   - Tanto los originales como los comprimidos están en `docs/public/images/`, con la convención `xxx.png` (original) + `xxx.webp` (el que realmente referencia el sitio).
   - Al añadir una captura: proporcione también el `.webp` y añada `src` junto con `width`/`height` explícitos al arreglo de imágenes de `docs/.vitepress/theme/components/Gallery.vue` (para evitar CLS).
   - El logotipo de navegación es `docs/public/images/omenspace-64.webp`, referenciado en `themeConfig.logo` de `config.mts`.
5. **Tras añadir o eliminar rutas**
   - Si añade una página de documentación: actualice la `sidebar` del idioma correspondiente en `config.mts` (`guideSidebarEn/Zh/Tr/Es/It`) y complete los archivos con el mismo nombre en los 5 idiomas.
   - Al terminar, ejecute en orden `npm run build` → `npm run verify` → `npm run deploy`.

### 5.3 Notas para editar la documentación multilingüe

- **Los nombres de archivo deben ser estrictamente equivalentes en los 5 idiomas**: al añadir `docs/guide/foo.md` en inglés, hay que añadir también `docs/zh/guide/foo.md`, `docs/tr/guide/foo.md`, `docs/es/guide/foo.md` y `docs/it/guide/foo.md`; de lo contrario falla la comprobación 1 (5-Locale Route Parity).
- **Los enlaces internos deben llevar el prefijo del idioma actual**: en los documentos `zh` escriba `/zh/guide/xxx`, nunca `/guide/xxx` ni `/tr/guide/xxx`, o fallará la comprobación 3 (fuga entre idiomas); se exceptúa la zona del selector de idioma.
- **Los enlaces e imágenes no deben apuntar a destinos inexistentes**: con `cleanUrls`, escriba `/zh/guide/install` (sin `.html`) y referencie imágenes como `/images/xxx.webp` con el archivo presente en `docs/public/images/`, o fallará la comprobación 2.
- **Conserve el frontmatter y los títulos**: cada página necesita un `title` y una `description` no vacíos (o deben generarse mediante `transformPageData()` para las páginas de placa), o fallará la comprobación 4; no codifique un título fijo en `boards/[id].md`, deje que `boards.json` lo dirija.
- **Evite `{{ }}` sin proteger**: si desea mostrar la sintaxis de interpolación de Vue en el texto, colóquela en un bloque de código o dentro de `<pre>`/`<code>`; de lo contrario la comprobación 4 la marcará como fuga de interpolación sin renderizar.
- **No introduzca símbolos con glifo ausente**: para los iconos de búsqueda/copiar use SVG en línea, nunca `⌕` (U+2315) ni `⧉` (U+29C9).
- **Los valores oscuros solo deben escribirse dentro del ámbito `.dark`**: al añadir variables de estilo, reutilice las variables semánticas `--omen-*` existentes en `custom.css` en lugar de escribir hex de fondo oscuro en reglas claras, o fallará la comprobación 6.
- **Enlaces de comentarios de placas**: el valor de filtro no debe concatenarse como el valor genérico `all` en el título del Issue (comprobación 7).

### 5.4 Líneas rojas de mantenimiento

- **Nunca** escriba en este repositorio (`wrangler.jsonc`, `config.mts`, cualquier archivo de `docs/`, el README o los mensajes de commit) ningún API Token, Cloudflare API Key, ID de cuenta, contraseña de correo u otro secreto; las credenciales de despliegue se aportan solo mediante variables de entorno locales o `wrangler login`.
- **Nunca** envíe código del sitio, textos traducidos, configuración de SEO ni recursos estáticos al repositorio upstream `omen-space`, para no contaminar las ramas de PR upstream; los cambios de código upstream también deben enviarse al repositorio `omen-space`.
- Tenga cuidado al modificar la estrategia de caché de `docs/public/_headers`: use `immutable` solo para `/assets/*` con hash y `/images/*` inmutables, y no aplique caché fuerte al HTML.
- Antes de cada publicación es obligatorio pasar las 7 comprobaciones con `npm run build && npm run verify` y solo después ejecutar `npm run deploy`.
