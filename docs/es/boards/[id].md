---
title: Detalles de la placa
layout: doc
aside: false
editLink: false
---

<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import boardsData from '../../.vitepress/data/boards.json'

interface Board {
  product_id: string
  model_name: string
  model_year: number
  family: string
  supports_fan_control_wmi?: boolean
  supports_fan_control_ec?: boolean
  supports_fan_curves?: boolean
  has_mux_switch?: boolean
  has_keyboard_backlight?: boolean
  has_four_zone_rgb?: boolean
  has_per_key_rgb?: boolean
  has_light_bar?: boolean
  supports_undervolt?: boolean
  supports_battery_care?: boolean
  notes?: string | null
}

const { params } = useData()
const models = (boardsData.models as Board[]) ?? []
const verifiedIds = new Set<string>(
  Array.isArray(boardsData.verified_boards)
    ? (boardsData.verified_boards as string[])
    : [],
)

const board = computed(() => {
  const id = String(params.value?.id ?? '').toLowerCase()
  return models.find((item) => item.product_id.toLowerCase() === id)
})

const isVerified = computed(
  () => !!board.value && verifiedIds.has(board.value.product_id),
)

const features = computed(() => {
  const item = board.value
  if (!item) return []
  return [
    {
      label: 'Control de ventiladores (WMI)',
      supported: !!item.supports_fan_control_wmi,
    },
    {
      label: 'Control de ventiladores (EC)',
      supported: !!item.supports_fan_control_ec,
    },
    { label: 'Curvas de ventilador', supported: !!item.supports_fan_curves },
    { label: 'Interruptor MUX', supported: !!item.has_mux_switch },
    {
      label: 'RGB',
      supported: !!(
        item.has_keyboard_backlight ||
        item.has_four_zone_rgb ||
        item.has_per_key_rgb ||
        item.has_light_bar
      ),
    },
    { label: 'Undervolt', supported: !!item.supports_undervolt },
    { label: 'Cuidado de batería', supported: !!item.supports_battery_care },
  ]
})

const installCommand =
  'curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable'

const issueUrl = computed(
  () =>
    `https://github.com/omenspace/omen-space/issues/new?title=${encodeURIComponent(
      'Solicitud de soporte de placa: ' + (board.value?.product_id ?? ''),
    )}`,
)
</script>

<div v-if="board" class="board-detail">
  <p class="board-detail__back">
    <a :href="withBase('/es/#boards')">← Volver a las placas</a>
  </p>
  <h1>{{ board.model_name }}</h1>
  <p class="board-detail__meta">
    <span class="board-detail__id">{{ board.product_id }}</span>
    <span>· {{ board.family }}</span>
    <span>· {{ board.model_year }}</span>
    <span v-if="isVerified" class="board-detail__verified">✓ Verificado</span>
  </p>

  <h2>Soporte de funciones</h2>
  <table class="board-detail__table">
    <thead>
      <tr>
        <th>Función</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="feature in features" :key="feature.label">
        <td>{{ feature.label }}</td>
        <td :class="feature.supported ? 'is-supported' : 'is-unsupported'">
          {{ feature.supported ? '✓ Compatible' : '— No compatible' }}
        </td>
      </tr>
    </tbody>
  </table>

  <h2>Notas</h2>
  <p>{{ board.notes || 'Aún no hay notas registradas para esta placa.' }}</p>

  <h2>Instalación</h2>
  <pre><code>{{ installCommand }}</code></pre>

  <p class="board-detail__links">
    <a :href="withBase('/es/#boards')">← Volver a las placas</a>
    <span> · </span>
    <a :href="withBase('/es/guide/install')">Guía de instalación</a>
    <span> · </span>
    <a :href="issueUrl" target="_blank" rel="noreferrer">
      Solicitar soporte de placa en GitHub →
    </a>
  </p>
</div>
<div v-else class="board-detail">
  <h1>Placa no encontrada</h1>
  <p>
    Este ID de placa aún no está en la base de datos.
    <a :href="withBase('/es/#boards')">← Volver a las placas</a>
  </p>
</div>
