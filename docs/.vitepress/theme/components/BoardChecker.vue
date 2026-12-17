<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import boardsData from '../../data/boards.json'

type LocaleKey = 'en' | 'zh' | 'tr' | 'es' | 'it'

interface Board {
  product_id: string
  model_name: string
  model_year: number
  family: string
  supports_fan_curves: boolean
  supports_undervolt: boolean
  supports_battery_care: boolean
  has_mux_switch: boolean
  has_keyboard_backlight: boolean
  has_four_zone_rgb: boolean
  has_per_key_rgb: boolean
  has_light_bar: boolean
  notes?: string | null
}

interface Badge {
  key: string
  label: string
  supported: boolean
}

interface CheckerCopy {
  dmiLabel: string
  copyAria: string
  copy: string
  copied: string
  searchAria: string
  placeholder: string
  filterAria: string
  allFamilies: (count: number) => string
  showingBefore: string
  showingBetween: string
  showingAfter: string
  clear: string
  fanCurves: string
  undervolt: string
  battery: string
  tooltip: (label: string, supported: boolean) => string
  statsVerified: string
  statsTotal: string
  statsFamilies: string
  emptyTitle: string
  emptyPrefix: string
  emptySuffix: string
  cta: string
  footer: string
  showFewer: string
  showAll: (count: number) => string
  verified: string
  verifiedTip: string
  issueTitle: (query: string) => string
  issueTitleGeneric: string
}

const ISSUE_URL = 'https://github.com/omenspace/omen-space/issues/new'
const DMI_COMMAND = 'cat /sys/devices/virtual/dmi/id/board_name'
const INITIAL_VISIBLE = 12
const SUPPORTED: LocaleKey[] = ['en', 'zh', 'tr', 'es', 'it']

const { lang } = useData()
const locale = computed<LocaleKey>(() => {
  const key = lang.value.slice(0, 2).toLowerCase() as LocaleKey
  return SUPPORTED.includes(key) ? key : 'en'
})
const prefix = computed(() => (locale.value === 'en' ? '' : `${locale.value}/`))

const copy: Record<LocaleKey, CheckerCopy> = {
  en: {
    dmiLabel: 'Run in terminal to find your board ID:',
    copyAria: 'Copy terminal command to read your board ID',
    copy: 'Copy',
    copied: 'Copied!',
    searchAria: 'Search board ID or model name',
    placeholder: 'Search board ID (e.g. 88F7, 8BC2) or model name…',
    filterAria: 'Filter by family',
    allFamilies: (count) => `All families (${count})`,
    showingBefore: 'Showing ',
    showingBetween: ' of ',
    showingAfter: ' boards',
    clear: 'Clear filters',
    fanCurves: 'Fan Curves',
    undervolt: 'Undervolt',
    battery: 'Battery Care',
    tooltip: (label, supported) =>
      `${label}: ${supported ? 'supported' : 'not supported'}`,
    statsVerified: 'hardware-verified boards',
    statsTotal: 'boards in database',
    statsFamilies: 'product families',
    emptyTitle: 'No matching board found',
    emptyPrefix: "We couldn't find ",
    emptySuffix:
      ' in the verified board database. Your laptop may still work — help us verify it!',
    cta: 'Request board support on GitHub →',
    footer: 'Board not listed? Open a support request and share your board ID.',
    showFewer: 'Show fewer',
    showAll: (count) => `Show all (${count} models)`,
    verified: 'Verified',
    verifiedTip: 'Hardware-verified board ID',
    issueTitle: (query) => `Board support request: ${query}`,
    issueTitleGeneric: 'Board support request: <Model>',
  },
  zh: {
    dmiLabel: '在终端运行以获取主板 ID：',
    copyAria: '复制获取主板 ID 的终端命令',
    copy: '复制',
    copied: '已复制',
    searchAria: '搜索主板 ID 或型号名称',
    placeholder: '搜索主板 ID（例如 88F7、8BC2）或型号名称…',
    filterAria: '按系列筛选',
    allFamilies: (count) => `全部系列（${count}）`,
    showingBefore: '显示 ',
    showingBetween: ' / ',
    showingAfter: ' 款主板',
    clear: '清除筛选',
    fanCurves: '风扇曲线',
    undervolt: '降压',
    battery: '电池养护',
    tooltip: (label, supported) =>
      `${label}：${supported ? '支持' : '不支持'}`,
    statsVerified: '硬件已验证主板',
    statsTotal: '数据库收录主板',
    statsFamilies: '产品系列',
    emptyTitle: '未找到匹配的主板',
    emptyPrefix: '在已验证的主板数据库中找不到 ',
    emptySuffix: '。你的笔记本可能仍然可用 —— 欢迎帮助我们验证！',
    cta: '在 GitHub 提交主板支持请求 →',
    footer: '没有找到你的主板？提交支持请求并告诉我们主板 ID。',
    showFewer: '收起',
    showAll: (count) => `展开全部（${count} 款机型）`,
    verified: '已验证',
    verifiedTip: '硬件已验证的主板 ID',
    issueTitle: (query) => `主板支持请求：${query}`,
    issueTitleGeneric: '主板适配申请：<机型>',
  },
  tr: {
    dmiLabel: 'Anakart kimliğinizi bulmak için terminalde çalıştırın:',
    copyAria: 'Anakart kimliğini okuyan terminal komutunu kopyala',
    copy: 'Kopyala',
    copied: 'Kopyalandı!',
    searchAria: 'Anakart kimliği veya model adı ara',
    placeholder: 'Anakart kimliği (örn. 88F7, 8BC2) veya model adı ara…',
    filterAria: 'Aileye göre filtrele',
    allFamilies: (count) => `Tüm aileler (${count})`,
    showingBefore: 'Gösterilen ',
    showingBetween: ' / ',
    showingAfter: ' anakart',
    clear: 'Filtreleri temizle',
    fanCurves: 'Fan Eğrileri',
    undervolt: 'Undervolt',
    battery: 'Pil Koruma',
    tooltip: (label, supported) =>
      `${label}: ${supported ? 'destekleniyor' : 'desteklenmiyor'}`,
    statsVerified: 'donanım doğrulamalı anakart',
    statsTotal: 'veritabanındaki anakart',
    statsFamilies: 'ürün ailesi',
    emptyTitle: 'Eşleşen anakart bulunamadı',
    emptyPrefix: 'Doğrulanmış anakart veritabanında ',
    emptySuffix:
      ' bulunamadı. Dizüstü bilgisayarınız yine de çalışabilir — doğrulamamıza yardım edin!',
    cta: 'GitHub üzerinde anakart desteği isteyin →',
    footer:
      'Anakartınız listede yok mu? Bir destek isteği açın ve anakart kimliğinizi paylaşın.',
    showFewer: 'Daha az göster',
    showAll: (count) => `Tümünü göster (${count} model)`,
    verified: 'Doğrulandı',
    verifiedTip: 'Donanım doğrulamalı anakart kimliği',
    issueTitle: (query) => `Anakart destek isteği: ${query}`,
    issueTitleGeneric: 'Anakart destek isteği: <Model>',
  },
  es: {
    dmiLabel: 'Ejecuta en la terminal para obtener el ID de tu placa:',
    copyAria: 'Copiar el comando de terminal para obtener el ID de la placa',
    copy: 'Copiar',
    copied: '¡Copiado!',
    searchAria: 'Buscar ID de placa o nombre del modelo',
    placeholder: 'Buscar ID de placa (p. ej. 88F7, 8BC2) o nombre del modelo…',
    filterAria: 'Filtrar por familia',
    allFamilies: (count) => `Todas las familias (${count})`,
    showingBefore: 'Mostrando ',
    showingBetween: ' de ',
    showingAfter: ' placas',
    clear: 'Borrar filtros',
    fanCurves: 'Curvas de ventilador',
    undervolt: 'Undervolt',
    battery: 'Cuidado de batería',
    tooltip: (label, supported) =>
      `${label}: ${supported ? 'compatible' : 'no compatible'}`,
    statsVerified: 'placas verificadas por hardware',
    statsTotal: 'placas en la base de datos',
    statsFamilies: 'familias de productos',
    emptyTitle: 'No se encontró ninguna placa coincidente',
    emptyPrefix: 'No pudimos encontrar ',
    emptySuffix:
      ' en la base de datos de placas verificadas. Tu portátil aún podría funcionar — ¡ayúdanos a verificarlo!',
    cta: 'Solicitar soporte de placa en GitHub →',
    footer:
      '¿Tu placa no aparece? Abre una solicitud de soporte y comparte tu ID de placa.',
    showFewer: 'Mostrar menos',
    showAll: (count) => `Mostrar todo (${count} modelos)`,
    verified: 'Verificado',
    verifiedTip: 'ID de placa verificado por hardware',
    issueTitle: (query) => `Solicitud de soporte de placa: ${query}`,
    issueTitleGeneric: 'Solicitud de soporte de placa: <Model>',
  },
  it: {
    dmiLabel: 'Esegui nel terminale per trovare l\'ID della tua scheda madre:',
    copyAria: 'Copia il comando da terminale per leggere l\'ID della scheda madre',
    copy: 'Copia',
    copied: 'Copiato!',
    searchAria: 'Cerca ID scheda madre o nome modello',
    placeholder: 'Cerca ID scheda madre (es. 88F7, 8BC2) o nome modello…',
    filterAria: 'Filtra per famiglia',
    allFamilies: (count) => `Tutte le famiglie (${count})`,
    showingBefore: 'Mostrando ',
    showingBetween: ' di ',
    showingAfter: ' schede madri',
    clear: 'Rimuovi filtri',
    fanCurves: 'Curve ventole',
    undervolt: 'Undervolt',
    battery: 'Cura batteria',
    tooltip: (label, supported) =>
      `${label}: ${supported ? 'supportato' : 'non supportato'}`,
    statsVerified: 'schede madri verificate hardware',
    statsTotal: 'schede madri nel database',
    statsFamilies: 'famiglie di prodotti',
    emptyTitle: 'Nessuna scheda madre corrispondente',
    emptyPrefix: 'Non abbiamo trovato ',
    emptySuffix:
      ' nel database delle schede madri verificate. Il tuo portatile potrebbe comunque funzionare — aiutaci a verificarlo!',
    cta: 'Richiedi supporto per la scheda madre su GitHub →',
    footer:
      'Scheda madre non in elenco? Apri una richiesta di supporto e condividi l\'ID della scheda madre.',
    showFewer: 'Mostra meno',
    showAll: (count) => `Mostra tutto (${count} modelli)`,
    verified: 'Verificata',
    verifiedTip: 'ID scheda madre verificato hardware',
    issueTitle: (query) => `Richiesta supporto scheda madre: ${query}`,
    issueTitleGeneric: 'Richiesta supporto scheda madre: <Model>',
  },
}

const t = computed(() => copy[locale.value])

const models = (boardsData.models as Board[]) ?? []

const verifiedIds = new Set<string>(
  Array.isArray(boardsData.verified_boards)
    ? (boardsData.verified_boards as string[])
    : [],
)
const verifiedCount = computed(() =>
  verifiedIds.size
    ? models.filter((board) => verifiedIds.has(board.product_id)).length
    : models.length,
)

const query = ref('')
const family = ref('all')
const showAll = ref(false)
const copiedHint = ref(false)
let hintTimer: ReturnType<typeof setTimeout> | undefined

const families = computed(() => {
  const counts = new Map<string, number>()
  for (const board of models) {
    counts.set(board.family, (counts.get(board.family) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }))
})

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return models.filter((board) => {
    if (family.value !== 'all' && board.family !== family.value) return false
    if (!term) return true
    return (
      board.product_id.toLowerCase().includes(term) ||
      board.model_name.toLowerCase().includes(term) ||
      board.family.toLowerCase().includes(term)
    )
  })
})

const isFiltering = computed(
  () => query.value.trim() !== '' || family.value !== 'all',
)

const visibleBoards = computed(() => {
  if (isFiltering.value || showAll.value) return filtered.value
  return filtered.value.slice(0, INITIAL_VISIBLE)
})

const canExpand = computed(
  () => !isFiltering.value && filtered.value.length > INITIAL_VISIBLE,
)

const toggleLabel = computed(() => {
  if (showAll.value) return t.value.showFewer
  return t.value.showAll(filtered.value.length)
})

const emptyIssueUrl = computed(() => {
  const term =
    query.value.trim() || (family.value !== 'all' ? family.value : '')
  const title = term
    ? t.value.issueTitle(term)
    : t.value.issueTitleGeneric
  return `${ISSUE_URL}?title=${encodeURIComponent(title)}`
})

function boardHref(board: Board) {
  return withBase(`/${prefix.value}boards/${board.product_id.toLowerCase()}`)
}

function badges(board: Board): Badge[] {
  return [
    {
      key: 'fan',
      label: t.value.fanCurves,
      supported: board.supports_fan_curves,
    },
    { key: 'mux', label: 'MUX', supported: board.has_mux_switch },
    {
      key: 'rgb',
      label: 'RGB',
      supported:
        board.has_keyboard_backlight ||
        board.has_four_zone_rgb ||
        board.has_per_key_rgb ||
        board.has_light_bar,
    },
    {
      key: 'undervolt',
      label: t.value.undervolt,
      supported: board.supports_undervolt,
    },
    {
      key: 'battery',
      label: t.value.battery,
      supported: board.supports_battery_care,
    },
  ]
}

function legacyCopy(text: string) {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  try {
    document.execCommand('copy')
  } finally {
    document.body.removeChild(area)
  }
}

async function copyBoardCommand() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(DMI_COMMAND)
    } else {
      legacyCopy(DMI_COMMAND)
    }
  } catch {
    legacyCopy(DMI_COMMAND)
  }
  copiedHint.value = true
  if (hintTimer) clearTimeout(hintTimer)
  hintTimer = setTimeout(() => {
    copiedHint.value = false
  }, 1800)
}

function clearFilters() {
  query.value = ''
  family.value = 'all'
  showAll.value = false
}

onBeforeUnmount(() => {
  if (hintTimer) clearTimeout(hintTimer)
})
</script>

<template>
  <div class="board-checker">
    <div class="board-checker__stats">
      <div class="board-stat">
        <strong>{{ verifiedCount }}</strong>
        <span>{{ t.statsVerified }}</span>
      </div>
      <div class="board-stat">
        <strong>{{ models.length }}</strong>
        <span>{{ t.statsTotal }}</span>
      </div>
      <div class="board-stat">
        <strong>{{ families.length }}</strong>
        <span>{{ t.statsFamilies }}</span>
      </div>
    </div>

    <button
      type="button"
      class="board-checker__hint"
      :aria-label="t.copyAria"
      @click="copyBoardCommand"
    >
      <span class="board-checker__hint-label">
        {{ t.dmiLabel }}
      </span>
      <code>{{ DMI_COMMAND }}</code>
      <span class="board-checker__hint-copy" :class="{ 'is-copied': copiedHint }">
        <svg
          v-if="copiedHint"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m5 13 4 4L19 7" />
        </svg>
        <svg
          v-else
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V6a2 2 0 0 1 2-2h9" />
        </svg>
        <span>{{ copiedHint ? t.copied : t.copy }}</span>
      </span>
    </button>

    <div class="board-checker__controls">
      <label class="board-checker__search">
        <span class="sr-only">{{ t.searchAria }}</span>
        <span class="board-checker__search-icon" aria-hidden="true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>
        <input
          v-model="query"
          type="search"
          :placeholder="t.placeholder"
          autocomplete="off"
          spellcheck="false"
        />
      </label>
      <label class="board-checker__family">
        <span class="sr-only">{{ t.filterAria }}</span>
        <select v-model="family">
          <option value="all">
            {{ t.allFamilies(models.length) }}
          </option>
          <option
            v-for="item in families"
            :key="item.name"
            :value="item.name"
          >
            {{ item.name }} ({{ item.count }})
          </option>
        </select>
      </label>
    </div>

    <div class="board-checker__meta">
      <span>
        {{ t.showingBefore }}<strong>{{ visibleBoards.length }}</strong>{{ t.showingBetween }}{{ models.length }}{{ t.showingAfter }}
      </span>
      <button
        v-if="query || family !== 'all'"
        type="button"
        class="board-checker__clear"
        @click="clearFilters"
      >
        {{ t.clear }}
      </button>
    </div>

    <div v-if="visibleBoards.length" class="board-checker__grid">
      <article
        v-for="board in visibleBoards"
        :key="board.product_id"
        class="board-card"
      >
        <header class="board-card__head">
          <div>
            <h3 class="board-card__name">
              <a :href="boardHref(board)">{{ board.model_name }}</a>
            </h3>
            <div class="board-card__meta">
              <a class="board-card__id" :href="boardHref(board)">
                {{ board.product_id }}
              </a>
              <span class="board-card__dot">·</span>
              <span>{{ board.family }}</span>
              <span class="board-card__dot">·</span>
              <span>{{ board.model_year }}</span>
            </div>
          </div>
          <span
            v-if="verifiedIds.size && verifiedIds.has(board.product_id)"
            class="board-card__verified"
            :title="t.verifiedTip"
          >
            ✓ {{ t.verified }}
          </span>
        </header>
        <p v-if="board.notes" class="board-card__notes">{{ board.notes }}</p>
        <div class="board-card__badges">
          <span
            v-for="badge in badges(board)"
            :key="badge.key"
            class="board-badge"
            :class="badge.supported ? 'is-supported' : 'is-unsupported'"
            :title="t.tooltip(badge.label, badge.supported)"
          >
            <span aria-hidden="true">{{ badge.supported ? '✓' : '–' }}</span>
            {{ badge.label }}
          </span>
        </div>
      </article>
    </div>

    <div v-else class="board-checker__empty">
      <div class="board-checker__empty-icon" aria-hidden="true">◈</div>
      <h3>{{ t.emptyTitle }}</h3>
      <p>
        {{ t.emptyPrefix }}<code>{{ query || family }}</code>{{ t.emptySuffix }}
      </p>
      <a
        class="board-checker__cta"
        :href="emptyIssueUrl"
        target="_blank"
        rel="noreferrer"
      >
        {{ t.cta }}
      </a>
    </div>

    <div v-if="canExpand" class="board-checker__more">
      <button type="button" @click="showAll = !showAll">
        {{ toggleLabel }}
      </button>
    </div>

    <div class="board-checker__footer">
      <span>{{ t.footer }}</span>
      <a :href="emptyIssueUrl" target="_blank" rel="noreferrer">
        github.com/omenspace/omen-space/issues/new →
      </a>
    </div>
  </div>
</template>
