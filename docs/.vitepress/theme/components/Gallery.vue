<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { useData } from 'vitepress'

type LocaleKey = 'en' | 'zh' | 'tr' | 'es' | 'it'

interface ShotText {
  label: string
  title: string
  description: string
}

interface GalleryCopy {
  tablist: string
  prev: string
  next: string
  close: string
  hint: string
  shots: ShotText[]
}

interface Shot extends ShotText {
  src: string
  width: number
  height: number
}

const SUPPORTED: LocaleKey[] = ['en', 'zh', 'tr', 'es', 'it']
const { lang } = useData()
const locale = computed<LocaleKey>(() => {
  const key = lang.value.slice(0, 2).toLowerCase() as LocaleKey
  return SUPPORTED.includes(key) ? key : 'en'
})

const shotSources = [
  { src: '/images/perf.webp', width: 1022, height: 766 },
  { src: '/images/monitor.webp', width: 1022, height: 766 },
  { src: '/images/undervolt.webp', width: 1022, height: 766 },
  { src: '/images/mux.webp', width: 1022, height: 766 },
  { src: '/images/keyboard.webp', width: 1112, height: 766 },
  { src: '/images/appprofiles.webp', width: 1022, height: 766 },
  { src: '/images/settings.webp', width: 1022, height: 766 },
  { src: '/images/overlay.webp', width: 560, height: 381 },
  { src: '/images/cli.webp', width: 730, height: 635 },
]

const copy: Record<LocaleKey, GalleryCopy> = {
  en: {
    tablist: 'Screenshot gallery',
    prev: 'Previous screenshot',
    next: 'Next screenshot',
    close: 'Close fullscreen preview',
    hint: 'Use ← / → to navigate · Esc to close',
    shots: [
      {
        label: 'Performance',
        title: 'Performance & Pinned Telemetry Dock',
        description:
          'Eco, Balanced and Performance thermal profiles with custom CPU/GPU fan curves, presets and a pinned live telemetry dock.',
      },
      {
        label: 'Monitor',
        title: 'System Monitor',
        description:
          '60-second power, temperature and load charts, storage and battery health telemetry, firmware metadata and network booster.',
      },
      {
        label: 'Power & Battery',
        title: 'Power & Battery',
        description:
          'Battery charge limiter with hysteresis, Intel RAPL PL1/PL2 limits, TCC offset, MSR undervolting and GPU Dynamic Boost.',
      },
      {
        label: 'Graphics',
        title: 'Graphics Switcher (MUX & PRIME)',
        description:
          'Hardware-gated Hybrid, Discrete, Advanced Optimus and Integrated switching with live display routing and PRIME Offload launch copy.',
      },
      {
        label: 'RGB Studio',
        title: 'RGB Studio',
        description:
          '4-zone OMEN, single-zone Victus, lightbar, desktop zones and HID per-key RGB with layouts, presets and animations.',
      },
      {
        label: 'App Profiles',
        title: 'Profile Manager',
        description:
          'Automatic per-app performance and fan rules that switch profiles when your games or workloads launch.',
      },
      {
        label: 'Settings',
        title: 'Unified Settings Hub',
        description:
          'General, updates and diagnostics in one place, with conflict detection, OTA checks, backups and one-click system dumps.',
      },
      {
        label: 'Quick Control HUD',
        title: 'Quick Control HUD',
        description:
          'A native Libadwaita floating overlay on Shift+F2 (configurable) with keyboard shortcuts and live telemetry.',
      },
      {
        label: 'CLI',
        title: 'Interactive CLI & TUI',
        description:
          'Scriptable terminal control and a full interactive dashboard backed by the daemon over D-Bus.',
      },
    ],
  },
  zh: {
    tablist: '界面截图预览',
    prev: '上一张截图',
    next: '下一张截图',
    close: '关闭全屏预览',
    hint: '使用 ← / → 切换 · Esc 关闭',
    shots: [
      {
        label: '性能',
        title: '性能与固定遥测栏',
        description:
          'Eco、Balanced 与 Performance 温控配置，自定义 CPU/GPU 风扇曲线、预设与固定实时遥测栏。',
      },
      {
        label: '监控',
        title: '系统监控',
        description:
          '60 秒功耗、温度与负载图表，存储与电池健康遥测、固件信息与网络加速。',
      },
      {
        label: '功耗与电池',
        title: '功耗与电池',
        description:
          '带迟滞的充电限制、Intel RAPL PL1/PL2 限制、TCC Offset、MSR 降压与 GPU Dynamic Boost。',
      },
      {
        label: '显卡',
        title: '显卡切换（MUX 与 PRIME）',
        description:
          '硬件验证的 Hybrid、Discrete、Advanced Optimus 与 Integrated 切换，实时屏幕路由与 PRIME Offload 启动命令复制。',
      },
      {
        label: 'RGB 工作室',
        title: 'RGB 灯效工作室',
        description:
          '4 分区 OMEN、单分区 Victus、灯条、桌面分区与 HID 单键 RGB，支持布局、预设与动画。',
      },
      {
        label: '应用配置',
        title: '配置管理器',
        description:
          '按应用自动切换性能与风扇规则的配置管理，游戏或工作负载启动时自动生效。',
      },
      {
        label: '设置',
        title: '统一设置中心',
        description:
          '通用、更新与诊断集中一处，含冲突检测、OTA 检查、备份与一键系统转储。',
      },
      {
        label: '快捷控制 HUD',
        title: '快捷控制 HUD',
        description:
          'Shift+F2（可自定义）触发的原生 Libadwaita 悬浮窗，支持键盘快捷键与实时遥测。',
      },
      {
        label: '命令行',
        title: '交互式 CLI 与 TUI',
        description:
          '由守护进程通过 D-Bus 支持的可脚本终端控制与完整交互式仪表盘。',
      },
    ],
  },
  tr: {
    tablist: 'Ekran görüntüsü galerisi',
    prev: 'Önceki ekran görüntüsü',
    next: 'Sonraki ekran görüntüsü',
    close: 'Tam ekran önizlemeyi kapat',
    hint: 'Gezinmek için ← / → · kapatmak için Esc',
    shots: [
      {
        label: 'Performans',
        title: 'Performans ve Sabit Telemetri Çubuğu',
        description:
          'Eco, Balanced ve Performance termal profilleri, özel CPU/GPU fan eğrileri, önayarlar ve sabit canlı telemetri çubuğu.',
      },
      {
        label: 'İzleme',
        title: 'Sistem İzleme',
        description:
          '60 saniyelik güç, sıcaklık ve yük grafikleri, depolama ve pil sağlığı telemetrisi, firmware bilgileri ve ağ hızlandırıcı.',
      },
      {
        label: 'Güç ve Pil',
        title: 'Güç ve Pil',
        description:
          'Histerezisli pil şarj sınırlayıcı, Intel RAPL PL1/PL2 limitleri, TCC Offset, MSR undervolt ve GPU Dynamic Boost.',
      },
      {
        label: 'Grafikler',
        title: 'Grafik Seçici (MUX ve PRIME)',
        description:
          'Donanım doğrulamalı Hybrid, Discrete, Advanced Optimus ve Integrated geçişi, canlı ekran yönlendirmesi ve PRIME Offload başlatma komutu kopyalama.',
      },
      {
        label: 'RGB Stüdyosu',
        title: 'RGB Stüdyosu',
        description:
          '4 bölgeli OMEN, tek bölgeli Victus, lightbar, masaüstü bölgeleri ve HID tuş bazlı RGB; düzenler, önayarlar ve animasyonlar.',
      },
      {
        label: 'Uygulama Profilleri',
        title: 'Profil Yöneticisi',
        description:
          'Oyunlarınız veya iş yükleriniz başladığında profilleri değiştiren otomatik uygulama başına performans ve fan kuralları.',
      },
      {
        label: 'Ayarlar',
        title: 'Birleşik Ayar Merkezi',
        description:
          'Genel, güncellemeler ve tanılama tek yerde; çakışma algılama, OTA denetimleri, yedekler ve tek tıkla sistem dökümü.',
      },
      {
        label: 'Hızlı Kontrol HUD',
        title: 'Hızlı Kontrol HUD',
        description:
          'Shift+F2 (yapılandırılabilir) üzerinde klavye kısayolları ve canlı telemetri içeren yerel Libadwaita yüzen katmanı.',
      },
      {
        label: 'CLI',
        title: 'Etkileşimli CLI ve TUI',
        description:
          'D-Bus üzerinden daemon destekli betiklenebilir terminal kontrolü ve tam etkileşimli gösterge paneli.',
      },
    ],
  },
  es: {
    tablist: 'Galería de capturas',
    prev: 'Captura anterior',
    next: 'Captura siguiente',
    close: 'Cerrar vista previa en pantalla completa',
    hint: 'Usa ← / → para navegar · Esc para cerrar',
    shots: [
      {
        label: 'Rendimiento',
        title: 'Rendimiento y barra de telemetría fija',
        description:
          'Perfiles térmicos Eco, Balanced y Performance con curvas de ventilador CPU/GPU personalizadas, preajustes y barra de telemetría en vivo fija.',
      },
      {
        label: 'Monitor',
        title: 'Monitor del sistema',
        description:
          'Gráficos de potencia, temperatura y carga de 60 s, telemetría de almacenamiento y salud de batería, metadatos de firmware y acelerador de red.',
      },
      {
        label: 'Energía y batería',
        title: 'Energía y batería',
        description:
          'Limitador de carga con histéresis, límites Intel RAPL PL1/PL2, TCC Offset, undervolt por MSR y GPU Dynamic Boost.',
      },
      {
        label: 'Gráficos',
        title: 'Selector de gráficos (MUX y PRIME)',
        description:
          'Cambio validado por hardware entre Hybrid, Discrete, Advanced Optimus e Integrated, enrutamiento de pantalla en vivo y copia de lanzamiento PRIME Offload.',
      },
      {
        label: 'RGB Studio',
        title: 'RGB Studio',
        description:
          'RGB de 4 zonas OMEN, zona única Victus, barra de luz, zonas de escritorio y por tecla HID con diseños, preajustes y animaciones.',
      },
      {
        label: 'Perfiles de apps',
        title: 'Gestor de perfiles',
        description:
          'Reglas automáticas de rendimiento y ventilador por aplicación que cambian de perfil al abrir tus juegos o cargas de trabajo.',
      },
      {
        label: 'Ajustes',
        title: 'Centro de ajustes unificado',
        description:
          'General, actualizaciones y diagnóstico en un solo lugar, con detección de conflictos, comprobaciones OTA, copias de seguridad y volcados del sistema con un clic.',
      },
      {
        label: 'HUD de control rápido',
        title: 'HUD de control rápido',
        description:
          'Superposición flotante nativa en Libadwaita con Shift+F2 (configurable), atajos de teclado y telemetría en vivo.',
      },
      {
        label: 'CLI',
        title: 'CLI y TUI interactiva',
        description:
          'Control de terminal programable y un panel interactivo completo respaldado por el daemon a través de D-Bus.',
      },
    ],
  },
  it: {
    tablist: 'Galleria di screenshot',
    prev: 'Screenshot precedente',
    next: 'Screenshot successivo',
    close: 'Chiudi anteprima a schermo intero',
    hint: 'Usa ← / → per navigare · Esc per chiudere',
    shots: [
      {
        label: 'Prestazioni',
        title: 'Prestazioni e barra di telemetria fissa',
        description:
          'Profili termici Eco, Balanced e Performance con curve ventole CPU/GPU personalizzate, preimpostazioni e barra di telemetria live fissa.',
      },
      {
        label: 'Monitor',
        title: 'Monitor di sistema',
        description:
          'Grafici di potenza, temperatura e carico a 60 s, telemetria di archiviazione e salute batteria, metadati firmware e acceleratore di rete.',
      },
      {
        label: 'Energia e batteria',
        title: 'Energia e batteria',
        description:
          'Limitatore di carica con isteresi, limiti Intel RAPL PL1/PL2, TCC Offset, undervolt MSR e GPU Dynamic Boost.',
      },
      {
        label: 'Grafica',
        title: 'Selettore grafico (MUX e PRIME)',
        description:
          'Cambio convalidato dall\'hardware tra Hybrid, Discrete, Advanced Optimus e Integrated, routing dello schermo in tempo reale e copia del comando di avvio PRIME Offload.',
      },
      {
        label: 'RGB Studio',
        title: 'RGB Studio',
        description:
          'RGB a 4 zone OMEN, zona singola Victus, lightbar, zone desktop e per tasto HID con layout, preimpostazioni e animazioni.',
      },
      {
        label: 'Profili app',
        title: 'Gestore profili',
        description:
          'Regole automatiche di prestazioni e ventole per applicazione che cambiano profilo all\'avvio di giochi o carichi di lavoro.',
      },
      {
        label: 'Impostazioni',
        title: 'Hub impostazioni unificato',
        description:
          'Generale, aggiornamenti e diagnostica in un unico posto, con rilevamento conflitti, controlli OTA, backup e dump di sistema con un clic.',
      },
      {
        label: 'HUD controllo rapido',
        title: 'HUD controllo rapido',
        description:
          'Overlay flottante nativo Libadwaita su Shift+F2 (configurabile) con scorciatoie da tastiera e telemetria live.',
      },
      {
        label: 'CLI',
        title: 'CLI e TUI interattiva',
        description:
          'Controllo terminale scriptabile e dashboard interattiva completa supportata dal daemon su D-Bus.',
      },
    ],
  },
}

const t = computed(() => copy[locale.value])
const shots = computed<Shot[]>(() =>
  shotSources.map(({ src, width, height }, index) => ({
    src,
    width,
    height,
    ...t.value.shots[index],
  })),
)

const activeIndex = ref(0)
const lightboxOpen = ref(false)
const activeShot = computed(() => shots.value[activeIndex.value])

function go(delta: number) {
  activeIndex.value = (activeIndex.value + delta + shots.value.length) % shots.value.length
}

function openLightbox(index = activeIndex.value) {
  activeIndex.value = index
  lightboxOpen.value = true
}

function closeLightbox() {
  lightboxOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const tag = target?.tagName?.toLowerCase()
  if (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target?.isContentEditable
  ) {
    return
  }
  if (event.key === 'Escape' && lightboxOpen.value) {
    event.preventDefault()
    closeLightbox()
    return
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    go(-1)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    go(1)
  }
}

watch(lightboxOpen, (open) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = open ? 'hidden' : ''
  }
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<template>
  <div class="gallery">
    <div
      class="gallery__tabs"
      role="tablist"
      :aria-label="t.tablist"
    >
      <button
        v-for="(shot, index) in shots"
        :key="shot.src"
        type="button"
        role="tab"
        class="gallery__tab"
        :class="{ 'is-active': index === activeIndex }"
        :aria-selected="index === activeIndex"
        @click="activeIndex = index"
      >
        {{ shot.label }}
      </button>
    </div>

    <div class="gallery__stage" role="tabpanel">
      <div class="gallery__frame">
        <button
          type="button"
          class="gallery__nav gallery__nav--prev"
          :aria-label="t.prev"
          @click="go(-1)"
        >
          ‹
        </button>
        <img
          v-for="(shot, index) in shots"
          v-show="index === activeIndex"
          :key="shot.src"
          :src="withBase(shot.src)"
          :width="shot.width"
          :height="shot.height"
          :alt="shot.title"
          :loading="index === 0 || index === activeIndex ? 'eager' : 'lazy'"
          :fetchpriority="index === 0 || index === activeIndex ? 'high' : 'low'"
          decoding="async"
          @click="openLightbox(index)"
        />
        <button
          type="button"
          class="gallery__nav gallery__nav--next"
          :aria-label="t.next"
          @click="go(1)"
        >
          ›
        </button>
      </div>
      <div class="gallery__caption">
        <div>
          <h3>{{ activeShot.title }}</h3>
          <p>{{ activeShot.description }}</p>
        </div>
        <span class="gallery__counter">{{ activeIndex + 1 }} / {{ shots.length }}</span>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="lightboxOpen"
        class="gallery-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="activeShot.title"
        @click.self="closeLightbox"
      >
        <button
          type="button"
          class="gallery-lightbox__close"
          :aria-label="t.close"
          @click="closeLightbox"
        >
          ×
        </button>
        <button
          type="button"
          class="gallery-lightbox__nav gallery-lightbox__nav--prev"
          :aria-label="t.prev"
          @click="go(-1)"
        >
          ‹
        </button>
        <img
          :src="withBase(activeShot.src)"
          :alt="activeShot.title"
          loading="lazy"
          decoding="async"
        />
        <button
          type="button"
          class="gallery-lightbox__nav gallery-lightbox__nav--next"
          :aria-label="t.next"
          @click="go(1)"
        >
          ›
        </button>
        <p class="gallery-lightbox__hint">{{ t.hint }}</p>
      </div>
    </Teleport>
  </div>
</template>
