# Sito Ufficiale e Sito di Documentazione di OMEN Space

🌐 [English](../README.md) · [简体中文](./README.zh-CN.md) · [Türkçe](./README.tr.md) · [Español](./README.es.md) · **Italiano**

Questo repository è il **sito ufficiale e sito di documentazione autonomo** di [OMEN Space](https://github.com/omenspace/omen-space), pubblicato su <https://omenspace.github.gv.uy>.

È mantenuto deliberatamente separato dal repository upstream `omen-space`: gli asset statici del sito, la configurazione SEO e i testi tradotti non entrano mai nel repository upstream. Qualsiasi modifica ad applicazione, driver, GUI, CLI o hardware deve essere inviata al repository upstream.

## Caratteristiche Principali

- **Piena parità in 5 lingue**: cinese semplificato, inglese, turco, spagnolo e italiano condividono la stessa struttura delle pagine e la stessa navigazione.
- **Verifica della scheda madre**: filtra in tempo reale le schede madri verificate per modello e identificativo, usando il `boards.json` dell'upstream.
- **Schede di installazione multi-canale**: passa tra AUR, pacchetto Debian e compilazione dai sorgenti con comandi copiabili con un clic.
- **Tema adattivo all'ora**: seleziona automaticamente il tema chiaro o scuro in base all'ora locale e lo applica prima del primo rendering per evitare lampeggiamenti.

## Stack Tecnologico

| Componente | Descrizione |
| --- | --- |
| Framework di documentazione | VitePress (`cleanUrls: true`, pagine statiche senza suffisso `.html`) |
| Componenti frontend | Componenti Vue 3 a file singolo registrati in `docs/.vitepress/theme/index.ts` |
| Piattaforma di deploy | Cloudflare Workers Static Assets (vedi `wrangler.jsonc`) |
| Strategia di cache | `docs/public/_headers` serve `/assets/*` e `/images/*` con cache immutabile di un anno |

## Sviluppo Locale

```bash
npm install      # installa le dipendenze
npm run dev      # avvia il server di sviluppo locale
npm run build    # genera l'output di produzione in docs/.vitepress/dist
npm run preview  # anteprima locale del sito compilato
npm run verify   # esegue i 7 controlli automatici del sito
npm run sync     # sincronizza i dati delle schede madri e la versione dall'upstream
```

## Contributi e Manutenzione

- Contributi (convenzioni delle directory, regole di documentazione, controlli preliminari): [CONTRIBUTING.md](../CONTRIBUTING.md)
- Manutenzione (comandi, deploy e cache, sincronizzazione upstream, flusso di rilascio): [MAINTAINING.md](../MAINTAINING.md)
