# Sito web ufficiale e documentazione online di OMEN Space

<p>🌐 <a href="../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.tr.md">Türkçe</a> · <a href="README.es.md">Español</a> · <strong>Italiano</strong></p>

Questo repository è il **sito web ufficiale / sito di documentazione autonomo** di [OMEN Space](https://github.com/omenspace/omen-space), pubblicato all'indirizzo <https://omenspace.github.gv.uy>.

- Offre agli utenti una home page di prodotto (funzionalità, ricerca della compatibilità delle schede, anteprime dell'interfaccia, comandi di installazione in una riga) e documentazione multilingue (installazione, architettura, backend, driver, GUI, CLI, tray, tasti macro, guida al contributo).
- **Deliberatamente indipendente dal repository upstream `omen-space`**: gli asset statici del sito, la configurazione SEO e i testi tradotti non entrano nel repository principale upstream, così le modifiche al sito non inquinano i branch di PR né la cronologia dei commit upstream. Qualsiasi modifica al codice upstream va inviata al repository `omen-space`.

---

## 1. Stack tecnologico e architettura di deployment

| Componente | Descrizione |
| --- | --- |
| Framework di documentazione | VitePress (`latest` in `package.json`, versione attualmente installata 1.6.4); `cleanUrls: true` produce pagine statiche senza il suffisso `.html` |
| Componenti frontend | Componenti a file singolo Vue 3 (3.5.x), registrati globalmente tramite `docs/.vitepress/theme/index.ts` |
| Piattaforma di deployment | Cloudflare Workers Static Assets (`wrangler` `latest`, attualmente 4.175.0) |
| Configurazione di deployment | `wrangler.jsonc` |
| Cache e header di risposta | `docs/public/_headers` (copiato in `dist/_headers` dopo la build) |
| Configurazione per i crawler | `docs/public/robots.txt` + `sitemap.xml` generato in fase di build |

### 1.1 Impostazioni chiave di `wrangler.jsonc`

- `name`: `omen-space-site`
- `assets.directory`: `./docs/.vitepress/dist` (directory di output predefinita di VitePress)
- `assets.not_found_handling`: `404-page` — i percorsi non corrispondenti restituiscono il file `404.html` generato invece di un fallback SPA, preservando la semantica reale del 404
- `routes`: `{ pattern: "omenspace.github.gv.uy", custom_domain: true }` — associa direttamente il dominio personalizzato, senza necessità di configurare manualmente `routes`/zone

### 1.2 Strategia di cache di `docs/public/_headers`

```text
/assets/*   Cache-Control: public, max-age=31536000, immutable
/images/*   Cache-Control: public, max-age=31536000, immutable
```

Gli artefatti di build con hash del contenuto e gli screenshot vengono memorizzati in cache come immutabili per un anno; l'HTML non riceve cache forte, quindi pagine ed etichette SEO diventano effettive immediatamente dopo ogni deployment.

---

## 2. Panoramica della struttura delle directory

```text
.
├── package.json                  # script npm e devDependencies (vitepress / wrangler)
├── wrangler.jsonc                # configurazione di deployment Workers Static Assets (directory, 404, dominio personalizzato)
├── README.md                     # README in inglese
├── readme/                       # README tradotti: README.zh-CN.md / README.tr.md / README.es.md / README.it.md
├── scripts/
│   └── verify-site.mjs           # 7 controlli automatici di verifica (npm run verify)
└── docs/
    ├── index.md                  # home page in inglese (con Gallery / BoardChecker / InstallTabs)
    ├── guide/                    # 10 documenti in inglese (index / install / architecture / backend /
    │                             #   driver / gui / cli / tray / macro-keys / CONTRIBUTING)
    ├── boards/
    │   ├── [id].md               # template dinamico per le pagine di dettaglio delle schede
    │   └── [id].paths.ts         # riutilizza boardPaths.ts per generare tutte le rotte delle schede
    ├── zh/ tr/ es/ it/           # 4 directory di localizzazione, identiche alla struttura inglese
    │   ├── index.md
    │   ├── guide/ (10 documenti)
    │   └── boards/[id].md + [id].paths.ts
    ├── public/
    │   ├── _headers              # header di cache immutabili per /assets/* e /images/*
    │   ├── robots.txt            # Allow: / + Sitemap che punta al dominio di produzione
    │   └── images/               # screenshot (png originale + webp compresso) e icona del sito omenspace-64.webp
    └── .vitepress/
        ├── config.mts            # configurazione sito / lingue / SEO / nav-sidebar / JSON-LD
        ├── data/
        │   ├── boards.json       # dati di compatibilità schede sincronizzati da upstream (models / verified_boards / wmaa_abort_prone_boards)
        │   └── boardPaths.ts     # legge boards.json e deduplica per product_id per generare le rotte delle schede
        └── theme/
            ├── index.ts          # estende il tema predefinito e registra 4 componenti globali
            ├── Layout.vue        # inietta ThemeSwitcher nella nav desktop e nel drawer mobile, aggiunge l'ancora #features
            ├── custom.css        # stili tema chiaro/scuro basati su due insiemi di variabili semantiche
            └── components/
                ├── Gallery.vue        # galleria di screenshot della home page (WebP + lightbox)
                ├── BoardChecker.vue   # ricerca / filtro compatibilità schede (legge boards.json)
                ├── InstallTabs.vue    # selettore del metodo di installazione (script in una riga / build da sorgente ecc.)
                └── ThemeSwitcher.vue  # selettore tema a tre stati chiaro / scuro / automatico
```

> Nota: `docs/.vitepress/cache`, `docs/.vitepress/dist`, `node_modules` e `.wrangler` sono elencati in `.gitignore` e non vengono versionati.

---

## 3. Funzionalità principali e dettagli di ingegneria

### 3.1 Localizzazione in 5 lingue dell'intero sito

- Lingue e percorsi: English `/`, 简体中文 `/zh/`, Türkçe `/tr/`, Español `/es/`, Italiano `/it/`; la tabella `LOCALES` in `docs/.vitepress/config.mts` definisce centralmente `hreflang` / `lang` / `prefix`.
- L'insieme delle lingue è allineato con `omen-types/src/i18n.rs` di upstream, per evitare che il sito e l'applicazione desktop supportino lingue diverse.
- Scala: **596 pagine HTML statiche** nell'output di build; **10 documenti per lingua** (`docs/guide/*.md` più 4 copie localizzate); `docs/.vitepress/data/boards.json` contiene **108 ID scheda univoci** (deduplicati per `product_id` in minuscolo), dai quali `getBoardPaths()` in `boardPaths.ts` genera automaticamente **5 × 108 pagine di dettaglio scheda**.
- Zero 404 cambiando lingua: l'insieme dei percorsi è perfettamente simmetrico in tutte le lingue, e sia gli `hreflang` sia i link del menu a discesa delle lingue vengono composti direttamente da `prefix`, quindi non esistono pagine presenti solo in alcune lingue.

### 3.2 Struttura della home page e i 4 componenti personalizzati

`docs/index.md` segue un ordine di sezioni orientato alla conversione: **Hero + fascia di fiducia 2×2 di pari altezza → `#gallery` (galleria di screenshot) → `#boards` (ricerca rapida delle schede supportate) → `#install` (installazione in una riga) → `#features` (6 schede delle funzionalità principali)** (l'ID ancora `#features` viene aggiunto da `Layout.vue` dopo il mount su `.VPHome .VPFeatures`).

- **`Gallery.vue`**: galleria interattiva di 9 screenshot delle interfacce principali (legge `/images/*.webp` e dichiara `width`/`height` espliciti per prevenire il CLS); supporta il cambio tramite tab, frecce sinistra/destra, navigazione da tastiera `←`/`→` e l'apertura a schermo intero in lightbox al clic (`Esc` o clic sull'overlay chiude); uno stage flex centrato impedisce che immagini piccole come `overlay.webp` vengano stirate o deformate.
- **`BoardChecker.vue`**: esegue direttamente `import boardsData from '../../data/boards.json'` (108 modelli / 95 verificati a livello hardware); consente di filtrare per ID scheda / nome modello / famiglia, copiare con un clic il comando di ricerca `cat /sys/devices/virtual/dmi/id/board_name`, mostra 12 schede per impostazione predefinita con espansione completa in un clic (eliminando lo scroll annidato), evidenzia il badge `product_id` e mostra un riepilogo `notes` troncato su due righe per distinguere modelli con lo stesso nome; il clic porta direttamente alla pagina di dettaglio della scheda, e lo stato vuoto precompila automaticamente il titolo della Issue GitHub (l'anomalia della concatenazione predefinita `all` è già stata evitata).
- **`InstallTabs.vue`**: cambio e copia con un clic tra `Stable` / `Canary` / `Arch Linux` / `NixOS`; i blocchi di comandi usano `white-space: pre; overflow-x: auto` per evitare che gli argomenti si spezzino su più righe; include un accesso alla revisione del sorgente `Inspect install.sh` e un link alla documentazione di installazione localizzata.
- **`ThemeSwitcher.vue`**: supporta il cambio a tre stati **Auto (chiaro 07:00–18:59 / scuro 19:00–06:59, risincronizzato ogni 60 secondi e al ritorno sulla pagina)** più **chiaro / scuro manuale**, persistito nella chiave `omen-theme-mode` di `localStorage`, con un badge neutro a bassa saturazione; `Layout.vue` lo monta sia in `#nav-bar-content-after` sia in `#nav-screen-content-after`.
- **`custom.css`**: definisce due insiemi di variabili semantiche per `:root` e `.dark` (`--omen-switcher-bg`, `--omen-input-bg`, `--omen-footer-bg`, `--omen-panel-bg`, `--omen-stage-bg`) e nasconde il selettore predefinito di VitePress (`.VPNavBarAppearance` / `.VPNavScreenAppearance`) per evitare due punti di ingresso al tema; inoltre limita le tabelle di `/boards/[id]` e i testi lunghi allo scroll locale, eliminando la barra di scorrimento orizzontale dell'intera pagina.

### 3.3 Ottimizzazioni SEO, visive e di prestazioni

- **SEO**: `cleanUrls` produce URL puliti; `sitemap.xml` è generato da VitePress con `hostname: https://omenspace.github.gv.uy`; `robots.txt` punta alla sitemap; `transformHead()` genera dinamicamente per ogni pagina un `canonical` assoluto `https` e **6 voci `hreflang`** (`en` / `zh-CN` / `tr` / `es` / `it` / `x-default`); le home page iniettano inoltre JSON-LD `SoftwareApplication` (con `inLanguage`).
- **Condivisione social**: in tutto il sito sono presenti i tag `og:type` / `og:site_name` / `og:title` / `og:description` / `og:image` / `og:url` e `twitter:card=summary_large_image`; `transformPageData()` scrive per ogni pagina di scheda un titolo reale basato su `model_name` e una descrizione localizzata a partire da `boards.json`.
- **Tema senza FOUC**: lo script inline nell'`head` di `config.mts` legge `omen-theme-mode` prima del primo paint, valuta la finestra automatica con `getHours()` (19:00–07:00 è considerato notte), esegue `classList.toggle('dark', ...)` e sincronizza `vitepress-theme-appearance`.
- **Icone**: i caratteri `⌕` (ricerca) e `⧉` (copia), che prima dipendevano dal fallback dei font, sono stati sostituiti con SVG inline, eliminando i riquadri di glifo mancante (questo vincolo è incluso nel controllo 7).
- **Peso delle immagini**:
  - Gli screenshot della galleria sono stati convertiti tutti in WebP: PNG totale circa 686 KB → WebP circa 307 KB (**-55,2%**).
  - Il logo della navigazione è passato a `docs/public/images/omenspace-64.webp`: 121 KB → 922 B (**-99,2%**).

---

## 4. Controlli automatici di verifica (`npm run verify`)

`scripts/verify-site.mjs` legge direttamente `docs/.vitepress/dist` e avvia `vitepress preview --port 4173` quando necessario per una validazione HTTP reale; il fallimento di una sola voce comporta `exit code 1`. In totale sono 7 controlli:

| # | Controllo | Cosa viene validato |
| --- | --- | --- |
| 1 | 5-Locale Route Parity | Prendendo come riferimento `index.html`, `guide/*.html` e `boards/*.html` della lingua radice (inglese), verifica una per una che esistano rotte con lo stesso nome in `zh/`, `tr/`, `es/` e `it/` |
| 2 | Internal Links & Assets | Dopo aver rimosso `<script>`/`<style>`/commenti, verifica che tutti gli `<a href>` interni puntino a HTML risolvibile e tutti gli `<img src>` a file reali dentro `dist` |
| 3 | Cross-Locale Leakage Audit | In `<main>`/`<aside>`/`<header>` delle pagine non inglesi, escludendo i nomi di classe del selettore di lingua, controlla che i link a `/guide` e `/boards` abbiano il prefisso della lingua corrente e non puntino a un'altra lingua |
| 4 | SEO, Canonical, Hreflang, JSON-LD, Sitemap, Robots, Headers | Verifica l'esistenza di `sitemap.xml`, `robots.txt`, `_headers` e `404.html`; `<title>` e `meta description` non vuoti su ogni pagina; `canonical` assoluto https senza `.html` né `//` ridondanti; esattamente 6 `hreflang` (`en, zh-CN, tr, es, it, x-default`); `application/ld+json` analizzabile su tutte le 5 home page; assenza di interpolazioni `{{ }}` non renderizzate nel testo visibile |
| 5 | Live HTTP Preview Check | Avvia la preview locale e richiede 18 rotte (5 home page, 5 pagine di documentazione, 5 pagine `/boards/88f7`, `sitemap.xml`, `robots.txt` e un percorso che deve restituire 404), validando i codici di stato e che `<html lang>` corrisponda alle attese (`en-US`/`zh-CN`/`tr-TR`/`es-ES`/`it-IT`) |
| 6 | Dual-Theme & Time-Adaptive Switcher Audit | Controlla che gli hex di sfondo scuro (`0f0f13` ecc.) in `custom.css` non trapelino fuori dall'ambito `.dark`; che esistano le 5 variabili semantiche; che il selettore di tema predefinito di VitePress sia nascosto; che ogni pagina HTML contenga i quattro elementi dello script tema inline (`omen-theme-mode`, `getHours()`, `classList.toggle('dark')`, `vitepress-theme-appearance`); e che tutte le 5 home page renderizzino `omen-theme-switcher` e il `omen-theme-switcher__seg` mobile |
| 7 | UI/UX Hygiene | Né l'HTML del sito né il codice di `docs/.vitepress/theme` possono contenere i caratteri di glifo mancante `U+2315` (`⌕`) e `U+29C9` (`⧉`); i titoli dei link di feedback sulle schede non possono contenere il valore di filtro generico `all` (`request%3A%20all`) |

---

## 5. Manuale di manutenzione quotidiana (SOP)

### 5.1 Comandi comuni

| Comando | Scopo |
| --- | --- |
| `npm install` | Installa le dipendenze (`vitepress`, `wrangler`) |
| `npm run dev` | Avvia il server di sviluppo locale (`vitepress dev docs`) |
| `npm run build` | Compila il sito statico in `docs/.vitepress/dist` (`vitepress build docs`) |
| `npm run preview` | Anteprima locale dell'output compilato (`vitepress preview docs`) |
| `npm run verify` | Esegue i 7 controlli di `scripts/verify-site.mjs` (**richiede prima `npm run build`**) |
| `npm run deploy` | Compila e distribuisce su Cloudflare (`vitepress build docs && wrangler deploy`) |

> Attualmente questo repository **non** dispone di script dedicati di sincronizzazione/conversione (in `scripts/` c'è solo `verify-site.mjs`); la sincronizzazione dei dati upstream e la compressione delle immagini sono operazioni manuali una tantum, descritte di seguito.

### 5.2 Sincronizzazione dei dati upstream e aggiornamento di versione

1. **Dati di compatibilità schede `docs/.vitepress/data/boards.json`**
   - Sincronizzare e sovrascrivere questo file dalla fonte dati delle schede del repository upstream `omen-space`, mantenendo la struttura di primo livello `models` / `verified_boards` / `wmaa_abort_prone_boards`.
   - Ogni record di `models` deve contenere almeno `product_id`, `model_name`, `model_year` e `family` (`boardPaths.ts` e `BoardMeta` in `config.mts` dipendono da questi campi).
   - Dopo la sovrascrittura il numero di rotte segue automaticamente il numero di `product_id` univoci; **non** è necessario aggiungere pagine manualmente. Dopo la build, usare i controlli 1 e 2 per confermare che le pagine scheda siano complete in tutte le 5 lingue.
2. **Numero di versione della Release**
   - Il numero di versione è codificato nelle voci `v2.8.2` del `themeConfig.nav` di ciascuna lingua, in `docs/.vitepress/config.mts` (6 punti in totale: il `themeConfig.nav` radice e quello di `locales.root/zh/tr/es/it`).
   - Tutti i link puntano a `RELEASE = https://github.com/omenspace/omen-space/releases/latest`, quindi di norma basta cambiare il numero di versione nel testo.
3. **Contenuto della documentazione**
   - Sorgente inglese: `docs/guide/*.md`; traduzioni: `docs/{zh,tr,es,it}/guide/*.md` (10 file ciascuna, con nomi dei file identici a quelli inglesi).
4. **Screenshot e risorse immagine**
   - Originali e file compressi si trovano entrambi in `docs/public/images/`, con la convenzione `xxx.png` (originale) + `xxx.webp` (quello effettivamente referenziato dal sito).
   - Quando si aggiunge uno screenshot: fornire anche il `.webp` e aggiungere `src` con `width`/`height` espliciti all'array di immagini in `docs/.vitepress/theme/components/Gallery.vue` (per prevenire il CLS).
   - Il logo della navigazione è `docs/public/images/omenspace-64.webp`, referenziato in `themeConfig.logo` di `config.mts`.
5. **Dopo l'aggiunta o la rimozione di rotte**
   - Se si aggiunge una pagina di documentazione: aggiornare la `sidebar` della lingua corrispondente in `config.mts` (`guideSidebarEn/Zh/Tr/Es/It`) e completare i file con lo stesso nome in tutte e 5 le lingue.
   - Al termine, eseguire in ordine `npm run build` → `npm run verify` → `npm run deploy`.

### 5.3 Note per la modifica della documentazione multilingue

- **I nomi dei file devono essere rigorosamente equivalenti nelle 5 lingue**: aggiungendo `docs/guide/foo.md` in inglese, vanno aggiunti anche `docs/zh/guide/foo.md`, `docs/tr/guide/foo.md`, `docs/es/guide/foo.md` e `docs/it/guide/foo.md`, altrimenti fallisce il controllo 1 (5-Locale Route Parity).
- **I link interni devono portare il prefisso della lingua corrente**: nei documenti `zh` scrivere `/zh/guide/xxx`, non `/guide/xxx` né `/tr/guide/xxx`, altrimenti fallisce il controllo 3 (perdita tra lingue); la zona del selettore di lingua è esclusa.
- **Link e immagini non devono puntare a destinazioni inesistenti**: con `cleanUrls`, scrivere `/zh/guide/install` (senza `.html`) e referenziare le immagini come `/images/xxx.webp` con il file presente in `docs/public/images/`, altrimenti fallisce il controllo 2.
- **Mantenere frontmatter e titoli**: ogni pagina necessita di `title` e `description` non vuoti (o devono essere generati da `transformPageData()` per le pagine scheda), altrimenti fallisce il controllo 4; non scrivere un titolo fisso in `boards/[id].md`, lasciare che sia `boards.json` a guidarlo.
- **Evitare `{{ }}` non protetti**: per mostrare la sintassi di interpolazione Vue nel testo, inserirla in un blocco di codice o in `<pre>`/`<code>`, altrimenti il controllo 4 la segnala come perdita di interpolazione non renderizzata.
- **Non introdurre simboli con glifo mancante**: per le icone di ricerca/copia usare SVG inline, mai `⌕` (U+2315) o `⧉` (U+29C9).
- **I valori scuri vanno scritti solo nell'ambito `.dark`**: quando si aggiungono variabili di stile, riutilizzare le variabili semantiche `--omen-*` già presenti in `custom.css` invece di scrivere hex di sfondo scuro nelle regole chiare, altrimenti fallisce il controllo 6.
- **Link di feedback sulle schede**: il valore del filtro non deve essere concatenato come valore generico `all` nel titolo della Issue (controllo 7).

### 5.4 Linee rosse di manutenzione

- **Mai** inserire in questo repository (`wrangler.jsonc`, `config.mts`, qualsiasi file in `docs/`, il README o i messaggi di commit) API Token, Cloudflare API Key, ID account, password di posta o altri segreti; le credenziali di deployment provengono solo da variabili d'ambiente locali o da `wrangler login`.
- **Mai** inviare codice del sito, testi tradotti, configurazione SEO o asset statici al repository upstream `omen-space`, per non inquinare i branch di PR upstream; anche le modifiche al codice upstream vanno inviate al repository `omen-space`.
- Prestare attenzione quando si modifica la strategia di cache di `docs/public/_headers`: usare `immutable` solo per `/assets/*` con hash e `/images/*` immutabili, e non applicare cache forte all'HTML.
- Prima di ogni rilascio è obbligatorio superare tutti e 7 i controlli con `npm run build && npm run verify` e solo dopo eseguire `npm run deploy`.
