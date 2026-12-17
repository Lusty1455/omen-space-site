<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

type ThemeMode = 'auto' | 'light' | 'dark'
const STORAGE_KEY = 'omen-theme-mode'

const DICT = {
  en: {
    label: 'Theme',
    auto: 'Auto',
    light: 'Light',
    dark: 'Dark',
    autoShort: 'Auto',
    current: (n: string) => `Theme: ${n}`,
  },
  zh: {
    label: '主题',
    auto: '自动',
    light: '浅色',
    dark: '深色',
    autoShort: '自动',
    current: (n: string) => `主题：${n}`,
  },
  tr: {
    label: 'Tema',
    auto: 'Otomatik',
    light: 'Açık',
    dark: 'Koyu',
    autoShort: 'Oto',
    current: (n: string) => `Tema: ${n}`,
  },
  es: {
    label: 'Tema',
    auto: 'Automático',
    light: 'Claro',
    dark: 'Oscuro',
    autoShort: 'Auto',
    current: (n: string) => `Tema: ${n}`,
  },
  it: {
    label: 'Tema',
    auto: 'Automatico',
    light: 'Chiaro',
    dark: 'Scuro',
    autoShort: 'Auto',
    current: (n: string) => `Tema: ${n}`,
  },
} as const

type LangKey = keyof typeof DICT

const { lang, isDark } = useData()

const t = computed(() => {
  const key = (lang.value || 'en').slice(0, 2) as LangKey
  return DICT[key in DICT ? key : 'en']
})
const mode = ref<ThemeMode>('auto')
const isNight = ref(false)
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const OPTIONS: ThemeMode[] = ['auto', 'light', 'dark']

function nightNow() {
  const hour = new Date().getHours()
  return hour < 7 || hour >= 19
}

function apply(next: ThemeMode) {
  const dark = next === 'dark' || (next === 'auto' && nightNow())
  isNight.value = nightNow()
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark)
  }
  try {
    localStorage.setItem(STORAGE_KEY, next)
    localStorage.setItem('vitepress-theme-appearance', dark ? 'dark' : 'light')
  } catch {}
  isDark.value = dark
}

function setMode(next: ThemeMode) {
  mode.value = next
  open.value = false
  apply(next)
}

function onOutside(event: Event) {
  if (!open.value) return
  if (root.value && !root.value.contains(event.target as Node)) open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

function optionLabel(key: ThemeMode) {
  return key === 'auto' ? t.value.auto : key === 'light' ? t.value.light : t.value.dark
}

const modeText = computed(() => optionLabel(mode.value))

let timer: ReturnType<typeof setInterval> | null = null

function syncFromClock() {
  if (mode.value !== 'auto') return
  apply('auto')
}

function onVisibility() {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') syncFromClock()
}

onMounted(() => {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(STORAGE_KEY)
  } catch {}
  mode.value = stored === 'light' || stored === 'dark' || stored === 'auto' ? stored : 'auto'
  apply(mode.value)
  timer = setInterval(syncFromClock, 60_000)
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('click', onOutside, true)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('visibilitychange', onVisibility)
  document.removeEventListener('click', onOutside, true)
  document.removeEventListener('keydown', onKeydown)
})

watch(
  () => mode.value,
  () => syncFromClock(),
)
</script>

<template>
  <div ref="root" class="omen-theme-switcher" :data-mode="mode">
    <!-- Desktop navbar dropdown -->
    <div class="omen-theme-switcher__desktop">
      <button
        type="button"
        class="omen-theme-switcher__trigger"
        :class="{ 'is-open': open }"
        :aria-label="`${t.label} · ${modeText}`"
        :title="t.current(modeText)"
        aria-haspopup="menu"
        :aria-expanded="open"
        @click="open = !open"
      >
        <span class="omen-theme-switcher__icon" aria-hidden="true">
          <template v-if="mode === 'auto'">
            <svg v-if="isNight" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
            <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.6v2.2M12 19.2v2.2M4.2 12H2M22 12h-2.2M6.3 6.3 4.8 4.8M19.2 19.2l-1.5-1.5M17.7 6.3l1.5-1.5M4.8 19.2l1.5-1.5" /></svg>
          </template>
          <svg v-else-if="mode === 'light'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.6v2.2M12 19.2v2.2M4.2 12H2M22 12h-2.2M6.3 6.3 4.8 4.8M19.2 19.2l-1.5-1.5M17.7 6.3l1.5-1.5M4.8 19.2l1.5-1.5" /></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
        </span>
        <span v-if="mode === 'auto'" class="omen-theme-switcher__badge" aria-hidden="true">A</span>
      </button>

      <div v-if="open" class="omen-theme-switcher__menu" role="menu" :aria-label="t.label">
        <button
          v-for="option in OPTIONS"
          :key="option"
          type="button"
          role="menuitemradio"
          :aria-checked="mode === option"
          class="omen-theme-switcher__option"
          :class="{ 'is-active': mode === option }"
          @click="setMode(option)"
        >
          <span class="omen-theme-switcher__option-icon" aria-hidden="true">
            <template v-if="option === 'auto'">◐</template>
            <template v-else-if="option === 'light'">☀</template>
            <template v-else>☾</template>
          </span>
          <span class="omen-theme-switcher__option-text">
            <strong>{{ optionLabel(option) }}</strong>
          </span>
          <span v-if="mode === option" class="omen-theme-switcher__check" aria-hidden="true">✓</span>
        </button>
      </div>
    </div>

    <!-- Mobile segmented control -->
    <div class="omen-theme-switcher__mobile" role="group" :aria-label="t.label">
      <button
        v-for="option in OPTIONS"
        :key="`m-${option}`"
        type="button"
        class="omen-theme-switcher__seg"
        :class="{ 'is-active': mode === option }"
        :aria-pressed="mode === option"
        @click="setMode(option)"
      >
        {{ option === 'auto' ? t.autoShort : optionLabel(option) }}
      </button>
    </div>
  </div>
</template>
