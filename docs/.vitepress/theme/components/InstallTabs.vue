<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useData } from 'vitepress'

type LocaleKey = 'en' | 'zh' | 'tr' | 'es' | 'it'
type TabId = 'stable' | 'canary' | 'arch' | 'nixos'

interface InstallTab {
  id: TabId
  label: string
  hint: string
  command: string
  note: string
}

interface TabCopy {
  label: string
  hint: string
  note: string
}

interface InstallCopy {
  aria: string
  tabs: Record<TabId, TabCopy>
  copy: string
  copied: string
  copyAria: (label: string) => string
  needManual: string
  readGuide: string
  inspect: string
}

const SUPPORTED: LocaleKey[] = ['en', 'zh', 'tr', 'es', 'it']
const { lang } = useData()
const locale = computed<LocaleKey>(() => {
  const key = lang.value.slice(0, 2).toLowerCase() as LocaleKey
  return SUPPORTED.includes(key) ? key : 'en'
})
const prefix = computed(() => (locale.value === 'en' ? '' : `${locale.value}/`))

const commands: Record<TabId, string> = {
  stable:
    'curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable',
  canary:
    'curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --canary',
  arch: 'git clone https://github.com/omenspace/omen-space.git\ncd omen-space\nmakepkg -si',
  nixos: 'nix profile install github:omenspace/omen-space',
}

const copy: Record<LocaleKey, InstallCopy> = {
  en: {
    aria: 'Installation methods',
    tabs: {
      stable: {
        label: 'Stable',
        hint: 'Recommended release build',
        note: 'Detects your distro, installs build dependencies, compiles the workspace and registers the hp-wmi & hp-omen-extra DKMS modules.',
      },
      canary: {
        label: 'Canary',
        hint: 'Latest commits from main',
        note: 'Tracks the main branch directly. Expect faster updates and occasionally less-tested changes.',
      },
      arch: {
        label: 'Arch Linux',
        hint: 'Build from PKGBUILD with makepkg',
        note: 'Builds and installs the Arch package locally, including the DKMS kernel drivers.',
      },
      nixos: {
        label: 'NixOS',
        hint: 'Install from Flakes',
        note: 'Installs OMEN Space declaratively from the upstream flake. Works on NixOS and Nix with flakes enabled.',
      },
    },
    copy: 'Copy',
    copied: 'Copied!',
    copyAria: (label) => `Copy ${label} install command`,
    needManual: 'Need a manual build, update, or uninstall?',
    readGuide: 'Read the full installation guide →',
    inspect: 'Inspect install.sh',
  },
  zh: {
    aria: '安装方式',
    tabs: {
      stable: {
        label: '稳定版',
        hint: '推荐的发布版本',
        note: '自动检测发行版、安装构建依赖、编译工作区，并注册 hp-wmi 与 hp-omen-extra DKMS 内核模块。',
      },
      canary: {
        label: '金丝雀版',
        hint: '跟踪 main 分支的最新提交',
        note: '直接跟踪 main 分支。更新更快，但偶尔包含测试较少的改动。',
      },
      arch: {
        label: 'Arch Linux',
        hint: '使用 makepkg 从 PKGBUILD 构建',
        note: '在本地构建并安装 Arch 软件包，包含 DKMS 内核驱动。',
      },
      nixos: {
        label: 'NixOS',
        hint: '从 Flakes 安装',
        note: '通过上游 flake 以声明式方式安装 OMEN Space。适用于 NixOS 以及启用 flakes 的 Nix。',
      },
    },
    copy: '复制',
    copied: '已复制',
    copyAria: (label) => `复制 ${label} 安装命令`,
    needManual: '需要手动构建、更新或卸载？',
    readGuide: '阅读完整安装指南 →',
    inspect: '查看 install.sh 源码',
  },
  tr: {
    aria: 'Kurulum yöntemleri',
    tabs: {
      stable: {
        label: 'Kararlı',
        hint: 'Önerilen sürüm derlemesi',
        note: 'Dağıtımını algılar, derleme bağımlılıklarını kurar, çalışma alanını derler ve hp-wmi & hp-omen-extra DKMS modüllerini kaydeder.',
      },
      canary: {
        label: 'Canary',
        hint: 'main dalındaki en son commit\'ler',
        note: 'Doğrudan main dalını takip eder. Daha hızlı güncellemeler ve ara sıra daha az test edilmiş değişiklikler bekleyin.',
      },
      arch: {
        label: 'Arch Linux',
        hint: 'PKGBUILD ile makepkg kullanarak derle',
        note: 'DKMS çekirdek sürücüleri dahil Arch paketini yerel olarak derler ve kurar.',
      },
      nixos: {
        label: 'NixOS',
        hint: 'Flakes üzerinden kur',
        note: 'Yukarı akış flake\'inden OMEN Space\'i bildirimsel olarak kurar. NixOS ve flakes etkinleştirilmiş Nix üzerinde çalışır.',
      },
    },
    copy: 'Kopyala',
    copied: 'Kopyalandı!',
    copyAria: (label) => `${label} kurulum komutunu kopyala`,
    needManual: 'Manuel derleme, güncelleme veya kaldırma mı gerekiyor?',
    readGuide: 'Tam kurulum kılavuzunu okuyun →',
    inspect: 'install.sh kaynağını incele',
  },
  es: {
    aria: 'Métodos de instalación',
    tabs: {
      stable: {
        label: 'Estable',
        hint: 'Versión de lanzamiento recomendada',
        note: 'Detecta tu distribución, instala las dependencias de compilación, compila el espacio de trabajo y registra los módulos DKMS hp-wmi y hp-omen-extra.',
      },
      canary: {
        label: 'Canary',
        hint: 'Últimos commits de main',
        note: 'Sigue directamente la rama main. Espera actualizaciones más rápidas y cambios ocasionalmente menos probados.',
      },
      arch: {
        label: 'Arch Linux',
        hint: 'Compila desde PKGBUILD con makepkg',
        note: 'Compila e instala localmente el paquete de Arch, incluidos los controladores del kernel DKMS.',
      },
      nixos: {
        label: 'NixOS',
        hint: 'Instala desde Flakes',
        note: 'Instala OMEN Space de forma declarativa desde el flake oficial. Funciona en NixOS y Nix con flakes habilitados.',
      },
    },
    copy: 'Copiar',
    copied: '¡Copiado!',
    copyAria: (label) => `Copiar el comando de instalación de ${label}`,
    needManual: '¿Necesitas una compilación manual, actualización o desinstalación?',
    readGuide: 'Leer la guía de instalación completa →',
    inspect: 'Ver el código de install.sh',
  },
  it: {
    aria: 'Metodi di installazione',
    tabs: {
      stable: {
        label: 'Stabile',
        hint: 'Build di rilascio consigliata',
        note: 'Rileva la distribuzione, installa le dipendenze di build, compila il workspace e registra i moduli DKMS hp-wmi e hp-omen-extra.',
      },
      canary: {
        label: 'Canary',
        hint: 'Ultimi commit da main',
        note: 'Segue direttamente il branch main. Aspettati aggiornamenti più rapidi e modifiche occasionalmente meno testate.',
      },
      arch: {
        label: 'Arch Linux',
        hint: 'Compila da PKGBUILD con makepkg',
        note: 'Compila e installa localmente il pacchetto Arch, inclusi i driver del kernel DKMS.',
      },
      nixos: {
        label: 'NixOS',
        hint: 'Installa da Flakes',
        note: 'Installa OMEN Space in modo dichiarativo dal flake upstream. Funziona su NixOS e Nix con flakes abilitati.',
      },
    },
    copy: 'Copia',
    copied: 'Copiato!',
    copyAria: (label) => `Copia il comando di installazione di ${label}`,
    needManual: 'Hai bisogno di una build manuale, aggiornamento o disinstallazione?',
    readGuide: 'Leggi la guida all\'installazione completa →',
    inspect: 'Esamina install.sh',
  },
}

const t = computed(() => copy[locale.value])

const tabs = computed<InstallTab[]>(() =>
  (['stable', 'canary', 'arch', 'nixos'] as TabId[]).map((id) => ({
    id,
    ...t.value.tabs[id],
    command: commands[id],
  })),
)

const guideHref = computed(() => `/${prefix.value}guide/install`)
const scriptHref =
  'https://github.com/omenspace/omen-space/blob/main/install.sh'

const activeId = ref<TabId>('stable')
const copiedId = ref<TabId | ''>('')
const active = computed(
  () => tabs.value.find((tab) => tab.id === activeId.value) ?? tabs.value[0],
)
let resetTimer: ReturnType<typeof setTimeout> | undefined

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

async function copyCommand() {
  const command = active.value.command
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(command)
    } else {
      legacyCopy(command)
    }
  } catch {
    legacyCopy(command)
  }
  copiedId.value = active.value.id
  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copiedId.value = ''
  }, 1800)
}

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
})
</script>

<template>
  <div class="install-tabs">
    <div class="install-tabs__head">
      <div
        class="install-tabs__tabs"
        role="tablist"
        :aria-label="t.aria"
      >
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          class="install-tabs__tab"
          :class="{ 'is-active': tab.id === activeId }"
          :aria-selected="tab.id === activeId"
          :title="tab.hint"
          @click="activeId = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <button
        type="button"
        class="install-tabs__copy"
        :class="{ 'is-copied': copiedId === activeId }"
        :aria-label="t.copyAria(active.label)"
        @click="copyCommand"
      >
        <span v-if="copiedId === activeId" class="install-tabs__copy-inner">
          <svg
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
          <span>{{ t.copied }}</span>
        </span>
        <span v-else class="install-tabs__copy-inner">
          <svg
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
          <span>{{ t.copy }}</span>
        </span>
      </button>
    </div>

    <div class="install-tabs__panel" role="tabpanel">
      <div class="install-tabs__meta">
        <span class="install-tabs__label">{{ active.label }}</span>
        <span class="install-tabs__hint">{{ active.hint }}</span>
      </div>
      <pre class="install-tabs__code"><code>{{ active.command }}</code></pre>
      <p class="install-tabs__note">{{ active.note }}</p>
    </div>

    <div class="install-tabs__footer">
      <span>{{ t.needManual }}</span>
      <a :href="guideHref">{{ t.readGuide }}</a>
      <a :href="scriptHref" target="_blank" rel="noreferrer">
        {{ t.inspect }}
      </a>
    </div>
  </div>
</template>
