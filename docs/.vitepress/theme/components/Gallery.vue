<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { useData } from 'vitepress'

type LocaleKey = 'en' | 'zh' | 'tr' | 'es' | 'it'

interface ShotText {
  label: string
  headline: string
  caption: string
  points: string[]
}

interface GalleryCopy {
  tablist: string
  prev: string
  next: string
  zoom: string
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
    zoom: 'Open fullscreen preview',
    close: 'Close fullscreen preview',
    hint: 'Use ← / → to navigate · Esc to close',
    shots: [
      {
        label: 'Performance',
        headline: 'Performance & Telemetry Dock',
        caption:
          'Eco, Balanced and Performance thermal profiles with custom CPU/GPU fan curves and a pinned live telemetry dock.',
        points: [
          'Eco, Balanced & Performance thermal presets',
          'Custom CPU/GPU fan curves and saved profiles',
          'Pinned live telemetry dock with quick resets',
        ],
      },
      {
        label: 'Monitor',
        headline: 'System Monitor',
        caption:
          'Live 60-second power, temperature and load charts alongside storage, battery health and firmware telemetry.',
        points: [
          '60-second power, thermal & load charts',
          'Storage, battery health & firmware metadata',
          'Built-in network booster toggle',
        ],
      },
      {
        label: 'Power & Battery',
        headline: 'Power & Battery',
        caption:
          'Battery charge limiter with hysteresis, Intel RAPL power limits, TCC offset, MSR undervolting and GPU Dynamic Boost.',
        points: [
          'Charge limiter with hysteresis protection',
          'Intel RAPL PL1/PL2, TCC offset & MSR undervolting',
          'GPU Dynamic Boost controls',
        ],
      },
      {
        label: 'Graphics',
        headline: 'Graphics Switcher (MUX & PRIME)',
        caption:
          'Hardware-gated Hybrid, Discrete, Advanced Optimus and Integrated switching with live display routing.',
        points: [
          'Hardware-gated Hybrid, Discrete, Optimus & Integrated',
          'Live display routing state',
          'PRIME Offload launch command copy',
        ],
      },
      {
        label: 'RGB Studio',
        headline: 'RGB Studio',
        caption:
          '4-zone OMEN, single-zone Victus, lightbar and HID per-key RGB with layouts, presets and animations.',
        points: [
          '4-zone OMEN, single-zone Victus & lightbar',
          'HID per-key RGB layouts',
          'Presets and animated lighting effects',
        ],
      },
      {
        label: 'App Profiles',
        headline: 'Profile Manager',
        caption:
          'Automatic per-app performance and fan rules that switch profiles the moment your games or workloads launch.',
        points: [
          'Per-app performance & fan rules',
          'Auto-switch on game or workload launch',
          'No manual profile juggling',
        ],
      },
      {
        label: 'Settings',
        headline: 'Unified Settings Hub',
        caption:
          'General, updates and diagnostics in one place, with conflict detection, OTA checks and one-click system dumps.',
        points: [
          'General, updates & diagnostics in one hub',
          'Conflict detection and OTA checks',
          'Backups and one-click system dumps',
        ],
      },
      {
        label: 'Quick Control HUD',
        headline: 'Quick Control HUD',
        caption:
          'A native Libadwaita floating overlay on Shift+F2 with keyboard shortcuts and live telemetry at a glance.',
        points: [
          'Native Libadwaita floating overlay',
          'Shift+F2 shortcut (configurable)',
          'Keyboard shortcuts and live telemetry',
        ],
      },
      {
        label: 'CLI',
        headline: 'Interactive CLI & TUI',
        caption:
          'Scriptable terminal control and a full interactive dashboard backed by the daemon over D-Bus.',
        points: [
          'Scriptable terminal control over D-Bus',
          'Full interactive TUI dashboard',
          'Same daemon and profiles as the GUI',
        ],
      },
    ],
  },
  zh: {
    tablist: '界面截图预览',
    prev: '上一张截图',
    next: '下一张截图',
    zoom: '打开全屏预览',
    close: '关闭全屏预览',
    hint: '使用 ← / → 切换 · Esc 关闭',
    shots: [
      {
        label: '性能',
        headline: '性能与固定遥测栏',
        caption:
          'Eco、Balanced 与 Performance 温控配置，自定义 CPU/GPU 风扇曲线与固定实时遥测栏。',
        points: [
          'Eco、Balanced、Performance 温控预设',
          '自定义 CPU/GPU 风扇曲线与配置保存',
          '固定实时遥测栏与一键恢复',
        ],
      },
      {
        label: '监控',
        headline: '系统监控',
        caption:
          '60 秒功耗、温度与负载图表，同时呈现实时存储、电池健康与固件遥测信息。',
        points: [
          '60 秒功耗、温度与负载曲线',
          '存储、电池健康与固件信息',
          '内置网络加速开关',
        ],
      },
      {
        label: '功耗与电池',
        headline: '功耗与电池',
        caption:
          '带迟滞的充电限制、Intel RAPL 功耗上限、TCC Offset、MSR 降压与 GPU Dynamic Boost。',
        points: [
          '带迟滞保护的充电上限',
          'Intel RAPL PL1/PL2、TCC Offset 与 MSR 降压',
          'GPU Dynamic Boost 调节',
        ],
      },
      {
        label: '显卡',
        headline: '显卡切换（MUX 与 PRIME）',
        caption:
          '经硬件校验的 Hybrid、Discrete、Advanced Optimus 与 Integrated 切换，实时显示当前屏幕路由。',
        points: [
          '硬件校验的 Hybrid、Discrete、Optimus 与 Integrated',
          '实时屏幕路由状态',
          'PRIME Offload 启动命令一键复制',
        ],
      },
      {
        label: 'RGB 工作室',
        headline: 'RGB 灯效工作室',
        caption:
          '4 分区 OMEN、单分区 Victus、灯条与 HID 单键 RGB，支持布局、预设与灯效动画。',
        points: [
          '4 分区 OMEN、单分区 Victus 与灯条',
          'HID 单键 RGB 布局',
          '预设方案与动态灯效',
        ],
      },
      {
        label: '应用配置',
        headline: '配置管理器',
        caption: '按应用自动切换性能与风扇规则，游戏或工作负载启动时即时生效。',
        points: [
          '按应用独立设置性能与风扇规则',
          '游戏或负载启动时自动切换',
          '无需手动反复切换配置',
        ],
      },
      {
        label: '设置',
        headline: '统一设置中心',
        caption: '通用、更新与诊断集中一处，含冲突检测、OTA 检查与一键系统转储。',
        points: [
          '通用、更新与诊断集中管理',
          '冲突检测与 OTA 更新检查',
          '配置备份与一键系统转储',
        ],
      },
      {
        label: '快捷控制 HUD',
        headline: '快捷控制 HUD',
        caption: 'Shift+F2（可自定义）呼出的原生 Libadwaita 悬浮窗，随时查看实时遥测与快捷开关。',
        points: [
          '原生 Libadwaita 悬浮窗',
          'Shift+F2 快捷键（可自定义）',
          '键盘快捷键与实时遥测',
        ],
      },
      {
        label: '命令行',
        headline: '交互式 CLI 与 TUI',
        caption: '由守护进程通过 D-Bus 提供支持的可脚本终端控制与完整交互式仪表盘。',
        points: [
          '通过 D-Bus 实现可脚本终端控制',
          '完整交互式 TUI 仪表盘',
          '与图形界面共用同一守护进程与配置',
        ],
      },
    ],
  },
  tr: {
    tablist: 'Ekran görüntüsü galerisi',
    prev: 'Önceki ekran görüntüsü',
    next: 'Sonraki ekran görüntüsü',
    zoom: 'Tam ekran önizlemeyi aç',
    close: 'Tam ekran önizlemeyi kapat',
    hint: 'Gezinmek için ← / → · kapatmak için Esc',
    shots: [
      {
        label: 'Performans',
        headline: 'Performans ve Telemetri Çubuğu',
        caption:
          'Eco, Balanced ve Performance termal profilleri, özel CPU/GPU fan eğrileri ve sabit canlı telemetri çubuğu.',
        points: [
          'Eco, Balanced ve Performance termal önayarları',
          'Özel CPU/GPU fan eğrileri ve kayıtlı profiller',
          'Sabit canlı telemetri çubuğu ve hızlı sıfırlama',
        ],
      },
      {
        label: 'İzleme',
        headline: 'Sistem İzleme',
        caption:
          '60 saniyelik güç, sıcaklık ve yük grafikleri ile depolama, pil sağlığı ve firmware telemetrisi.',
        points: [
          '60 saniyelik güç, sıcaklık ve yük grafikleri',
          'Depolama, pil sağlığı ve firmware bilgileri',
          'Yerleşik ağ hızlandırıcı anahtarı',
        ],
      },
      {
        label: 'Güç ve Pil',
        headline: 'Güç ve Pil',
        caption:
          'Histerezisli pil şarj sınırlayıcı, Intel RAPL güç limitleri, TCC Offset, MSR undervolt ve GPU Dynamic Boost.',
        points: [
          'Histerezis korumalı şarj sınırlayıcı',
          'Intel RAPL PL1/PL2, TCC Offset ve MSR undervolt',
          'GPU Dynamic Boost denetimleri',
        ],
      },
      {
        label: 'Grafikler',
        headline: 'Grafik Seçici (MUX ve PRIME)',
        caption:
          'Donanım doğrulamalı Hybrid, Discrete, Advanced Optimus ve Integrated geçişi, canlı ekran yönlendirmesi.',
        points: [
          'Donanım doğrulamalı Hybrid, Discrete, Optimus ve Integrated',
          'Canlı ekran yönlendirme durumu',
          'PRIME Offload başlatma komutu kopyalama',
        ],
      },
      {
        label: 'RGB Stüdyosu',
        headline: 'RGB Stüdyosu',
        caption:
          '4 bölgeli OMEN, tek bölgeli Victus, lightbar ve HID tuş bazlı RGB; düzenler, önayarlar ve animasyonlar.',
        points: [
          '4 bölgeli OMEN, tek bölgeli Victus ve lightbar',
          'HID tuş bazlı RGB düzenleri',
          'Önayarlar ve animasyonlu ışık efektleri',
        ],
      },
      {
        label: 'Uygulama Profilleri',
        headline: 'Profil Yöneticisi',
        caption:
          'Oyunlarınız veya iş yükleriniz başladığında profilleri otomatik değiştiren uygulama başına kurallar.',
        points: [
          'Uygulama başına performans ve fan kuralları',
          'Oyun veya iş yükü başlarken otomatik geçiş',
          'Manuel profil değiştirme gerektirmez',
        ],
      },
      {
        label: 'Ayarlar',
        headline: 'Birleşik Ayar Merkezi',
        caption:
          'Genel, güncellemeler ve tanılama tek yerde; çakışma algılama, OTA denetimleri ve tek tıkla sistem dökümü.',
        points: [
          'Genel, güncelleme ve tanılama tek merkezde',
          'Çakışma algılama ve OTA denetimleri',
          'Yedekler ve tek tıkla sistem dökümü',
        ],
      },
      {
        label: 'Hızlı Kontrol HUD',
        headline: 'Hızlı Kontrol HUD',
        caption:
          'Shift+F2 (yapılandırılabilir) üzerinde klavye kısayolları ve canlı telemetri içeren yerel Libadwaita katmanı.',
        points: [
          'Yerel Libadwaita yüzen katmanı',
          'Shift+F2 kısayolu (yapılandırılabilir)',
          'Klavye kısayolları ve canlı telemetri',
        ],
      },
      {
        label: 'CLI',
        headline: 'Etkileşimli CLI ve TUI',
        caption:
          'D-Bus üzerinden daemon destekli betiklenebilir terminal kontrolü ve tam etkileşimli gösterge paneli.',
        points: [
          'D-Bus üzerinden betiklenebilir terminal kontrolü',
          'Tam etkileşimli TUI gösterge paneli',
          'GUI ile aynı daemon ve profiller',
        ],
      },
    ],
  },
  es: {
    tablist: 'Galería de capturas',
    prev: 'Captura anterior',
    next: 'Captura siguiente',
    zoom: 'Abrir vista previa en pantalla completa',
    close: 'Cerrar vista previa en pantalla completa',
    hint: 'Usa ← / → para navegar · Esc para cerrar',
    shots: [
      {
        label: 'Rendimiento',
        headline: 'Rendimiento y barra de telemetría',
        caption:
          'Perfiles térmicos Eco, Balanced y Performance con curvas de ventilador CPU/GPU y barra de telemetría fija.',
        points: [
          'Preajustes térmicos Eco, Balanced y Performance',
          'Curvas de ventilador CPU/GPU y perfiles guardados',
          'Barra de telemetría en vivo fija con reinicio rápido',
        ],
      },
      {
        label: 'Monitor',
        headline: 'Monitor del sistema',
        caption:
          'Gráficos de potencia, temperatura y carga de 60 s junto a telemetría de almacenamiento, batería y firmware.',
        points: [
          'Gráficos de potencia, temperatura y carga de 60 s',
          'Almacenamiento, salud de batería y metadatos de firmware',
          'Acelerador de red integrado',
        ],
      },
      {
        label: 'Energía y batería',
        headline: 'Energía y batería',
        caption:
          'Limitador de carga con histéresis, límites Intel RAPL, TCC Offset, undervolt por MSR y GPU Dynamic Boost.',
        points: [
          'Limitador de carga con protección de histéresis',
          'Intel RAPL PL1/PL2, TCC Offset y undervolt MSR',
          'Controles GPU Dynamic Boost',
        ],
      },
      {
        label: 'Gráficos',
        headline: 'Selector de gráficos (MUX y PRIME)',
        caption:
          'Cambio validado por hardware entre Hybrid, Discrete, Advanced Optimus e Integrated con enrutamiento en vivo.',
        points: [
          'Hybrid, Discrete, Optimus e Integrated validados por hardware',
          'Estado de enrutamiento de pantalla en vivo',
          'Copia del comando de lanzamiento PRIME Offload',
        ],
      },
      {
        label: 'RGB Studio',
        headline: 'RGB Studio',
        caption:
          'RGB de 4 zonas OMEN, zona única Victus, barra de luz y por tecla HID con diseños, preajustes y animaciones.',
        points: [
          '4 zonas OMEN, zona única Victus y barra de luz',
          'Diseños RGB por tecla HID',
          'Preajustes y efectos de iluminación animados',
        ],
      },
      {
        label: 'Perfiles de apps',
        headline: 'Gestor de perfiles',
        caption:
          'Reglas automáticas de rendimiento y ventilador por aplicación que cambian de perfil al abrir juegos o cargas.',
        points: [
          'Reglas de rendimiento y ventilador por aplicación',
          'Cambio automático al lanzar juegos o cargas',
          'Sin cambiar de perfil a mano',
        ],
      },
      {
        label: 'Ajustes',
        headline: 'Centro de ajustes unificado',
        caption:
          'General, actualizaciones y diagnóstico en un solo lugar, con detección de conflictos y comprobaciones OTA.',
        points: [
          'General, actualizaciones y diagnóstico en un solo lugar',
          'Detección de conflictos y comprobaciones OTA',
          'Copias de seguridad y volcados del sistema en un clic',
        ],
      },
      {
        label: 'HUD de control rápido',
        headline: 'HUD de control rápido',
        caption:
          'Superposición flotante nativa en Libadwaita con Shift+F2, atajos de teclado y telemetría en vivo.',
        points: [
          'Superposición flotante nativa en Libadwaita',
          'Atajo Shift+F2 (configurable)',
          'Atajos de teclado y telemetría en vivo',
        ],
      },
      {
        label: 'CLI',
        headline: 'CLI y TUI interactiva',
        caption:
          'Control de terminal programable y un panel interactivo completo respaldado por el daemon a través de D-Bus.',
        points: [
          'Control de terminal programable por D-Bus',
          'Panel interactivo completo en TUI',
          'Mismo daemon y perfiles que la interfaz gráfica',
        ],
      },
    ],
  },
  it: {
    tablist: 'Galleria di screenshot',
    prev: 'Screenshot precedente',
    next: 'Screenshot successivo',
    zoom: 'Apri anteprima a schermo intero',
    close: 'Chiudi anteprima a schermo intero',
    hint: 'Usa ← / → per navigare · Esc per chiudere',
    shots: [
      {
        label: 'Prestazioni',
        headline: 'Prestazioni e barra di telemetria',
        caption:
          'Profili termici Eco, Balanced e Performance con curve ventole CPU/GPU e barra di telemetria live fissa.',
        points: [
          'Preimpostazioni termiche Eco, Balanced e Performance',
          'Curve ventole CPU/GPU e profili salvati',
          'Barra di telemetria live fissa con reset rapido',
        ],
      },
      {
        label: 'Monitor',
        headline: 'Monitor di sistema',
        caption:
          'Grafici di potenza, temperatura e carico a 60 s insieme a telemetria di archiviazione, batteria e firmware.',
        points: [
          'Grafici di potenza, temperatura e carico a 60 s',
          'Archiviazione, salute batteria e metadati firmware',
          'Acceleratore di rete integrato',
        ],
      },
      {
        label: 'Energia e batteria',
        headline: 'Energia e batteria',
        caption:
          'Limitatore di carica con isteresi, limiti Intel RAPL, TCC Offset, undervolt MSR e GPU Dynamic Boost.',
        points: [
          'Limitatore di carica con protezione a isteresi',
          'Intel RAPL PL1/PL2, TCC Offset e undervolt MSR',
          'Controlli GPU Dynamic Boost',
        ],
      },
      {
        label: 'Grafica',
        headline: 'Selettore grafico (MUX e PRIME)',
        caption:
          'Cambio convalidato dall\'hardware tra Hybrid, Discrete, Advanced Optimus e Integrated con routing in tempo reale.',
        points: [
          'Hybrid, Discrete, Optimus e Integrated convalidati dall\'hardware',
          'Stato del routing dello schermo in tempo reale',
          'Copia del comando di avvio PRIME Offload',
        ],
      },
      {
        label: 'RGB Studio',
        headline: 'RGB Studio',
        caption:
          'RGB a 4 zone OMEN, zona singola Victus, lightbar e per tasto HID con layout, preimpostazioni e animazioni.',
        points: [
          '4 zone OMEN, zona singola Victus e lightbar',
          'Layout RGB per tasto HID',
          'Preimpostazioni ed effetti di luce animati',
        ],
      },
      {
        label: 'Profili app',
        headline: 'Gestore profili',
        caption:
          'Regole automatiche di prestazioni e ventole per applicazione che cambiano profilo all\'avvio di giochi o carichi.',
        points: [
          'Regole di prestazioni e ventole per applicazione',
          'Cambio automatico all\'avvio di giochi o carichi',
          'Nessun cambio manuale di profilo',
        ],
      },
      {
        label: 'Impostazioni',
        headline: 'Hub impostazioni unificato',
        caption:
          'Generale, aggiornamenti e diagnostica in un unico posto, con rilevamento conflitti e controlli OTA.',
        points: [
          'Generale, aggiornamenti e diagnostica in un unico hub',
          'Rilevamento conflitti e controlli OTA',
          'Backup e dump di sistema con un clic',
        ],
      },
      {
        label: 'HUD controllo rapido',
        headline: 'HUD controllo rapido',
        caption:
          'Overlay flottante nativo Libadwaita su Shift+F2 con scorciatoie da tastiera e telemetria live.',
        points: [
          'Overlay flottante nativo Libadwaita',
          'Scorciatoia Shift+F2 (configurabile)',
          'Scorciatoie da tastiera e telemetria live',
        ],
      },
      {
        label: 'CLI',
        headline: 'CLI e TUI interattiva',
        caption:
          'Controllo terminale scriptabile e una dashboard interattiva completa supportata dal daemon su D-Bus.',
        points: [
          'Controllo terminale scriptabile su D-Bus',
          'Dashboard interattiva completa in TUI',
          'Stesso daemon e profili dell\'interfaccia grafica',
        ],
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

    <Transition name="gallery-swap" mode="out-in">
      <div :key="activeIndex" class="gallery__story" role="tabpanel">
        <div class="gallery__copy">
            <h3>{{ activeShot.headline }}</h3>
            <p>{{ activeShot.caption }}</p>
            <ul class="gallery__points">
              <li v-for="point in activeShot.points" :key="point">
                <svg
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4.5 10.5 8.2 14.2 15.5 6.6" />
                </svg>
                <span>{{ point }}</span>
              </li>
            </ul>

            <div class="gallery__controls">
              <button
                type="button"
                class="gallery__ctrl"
                :aria-label="t.prev"
                @click="go(-1)"
              >
                <svg
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12.2 4.5 6.7 10l5.5 5.5" />
                </svg>
              </button>
              <button
                type="button"
                class="gallery__ctrl"
                :aria-label="t.next"
                @click="go(1)"
              >
                <svg
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7.8 4.5 13.3 10l-5.5 5.5" />
                </svg>
              </button>
              <span class="gallery__counter">{{ activeIndex + 1 }} / {{ shots.length }}</span>
              <button
                type="button"
                class="gallery__ctrl gallery__ctrl--zoom"
                :aria-label="t.zoom"
                @click="openLightbox()"
              >
                <svg
                  viewBox="0 0 20 20"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="8.8" cy="8.8" r="4.6" />
                  <path d="M12.4 12.4 16.5 16.5M8.8 6.8v4M6.8 8.8h4" />
                </svg>
              </button>
            </div>
          </div>

          <div class="gallery__media">
            <button
              type="button"
              class="gallery__shot-card"
              :aria-label="t.zoom"
              @click="openLightbox()"
            >
              <img
                :src="withBase(activeShot.src)"
                :width="activeShot.width"
                :height="activeShot.height"
                :alt="activeShot.headline"
                :loading="activeIndex === 0 ? 'eager' : 'lazy'"
                :fetchpriority="activeIndex === 0 ? 'high' : 'low'"
                decoding="async"
              />
            </button>
          </div>
        </div>
      </Transition>

    <Teleport to="body">
      <div
        v-if="lightboxOpen"
        class="gallery-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="activeShot.headline"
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
          :width="activeShot.width"
          :height="activeShot.height"
          :alt="activeShot.headline"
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
