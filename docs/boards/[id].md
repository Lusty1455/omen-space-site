---
title: Board Details
layout: doc
aside: false
editLink: false
---

<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import boardsData from '../.vitepress/data/boards.json'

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
      label: 'Fan Control (WMI)',
      supported: !!item.supports_fan_control_wmi,
    },
    {
      label: 'Fan Control (EC)',
      supported: !!item.supports_fan_control_ec,
    },
    { label: 'Fan Curves', supported: !!item.supports_fan_curves },
    { label: 'MUX Switch', supported: !!item.has_mux_switch },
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
    { label: 'Battery Care', supported: !!item.supports_battery_care },
  ]
})

const installCommand =
  'curl -sSL https://raw.githubusercontent.com/omenspace/omen-space/main/install.sh | sudo bash -s -- --stable'

const issueUrl = computed(
  () =>
    `https://github.com/omenspace/omen-space/issues/new?title=${encodeURIComponent(
      'Board support request: ' + (board.value?.product_id ?? ''),
    )}`,
)
</script>

<div v-if="board" class="board-detail">
  <p class="board-detail__back">
    <a :href="withBase('/#boards')">← Back to boards</a>
  </p>
  <h1>{{ board.model_name }}</h1>
  <p class="board-detail__meta">
    <span class="board-detail__id">{{ board.product_id }}</span>
    <span>· {{ board.family }}</span>
    <span>· {{ board.model_year }}</span>
    <span v-if="isVerified" class="board-detail__verified">✓ Verified</span>
  </p>

  <h2>Feature support</h2>
  <table class="board-detail__table">
    <thead>
      <tr>
        <th>Feature</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="feature in features" :key="feature.label">
        <td>{{ feature.label }}</td>
        <td :class="feature.supported ? 'is-supported' : 'is-unsupported'">
          {{ feature.supported ? '✓ Supported' : '— Not supported' }}
        </td>
      </tr>
    </tbody>
  </table>

  <h2>Notes</h2>
  <p>{{ board.notes || 'No notes recorded for this board yet.' }}</p>

  <h2>Install</h2>
  <pre><code>{{ installCommand }}</code></pre>

  <p class="board-detail__links">
    <a :href="withBase('/#boards')">← Back to boards</a>
    <span> · </span>
    <a :href="withBase('/guide/install')">Installation guide</a>
    <span> · </span>
    <a :href="issueUrl" target="_blank" rel="noreferrer">
      Request board support on GitHub →
    </a>
  </p>
</div>
<div v-else class="board-detail">
  <h1>Board not found</h1>
  <p>
    This board ID is not in the database yet.
    <a :href="withBase('/#boards')">← Back to boards</a>
  </p>
</div>
